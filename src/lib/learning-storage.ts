/** 两种数据分开存放，现有浏览器里的键名和同页事件名保持不变。 */
const stores = {
  progress: { key: "ts-py-learning-progress", event: "progress-updated" },
  checks: { key: "ts-py-practice-checks", event: "practice-check-updated" },
} as const;

type Store = keyof typeof stores;
export type Snapshot<T> =
  { status: "ready"; value: T } | { status: "invalid"; raw: string } | { status: "unavailable" };

export function readSnapshot<T>(
  store: Store,
  parse: (value: unknown) => T | null,
  initial: () => T
): Snapshot<T> {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(stores[store].key);
  } catch {
    return { status: "unavailable" };
  }
  // 只把从未保存过的库视为新用户。读失败或格式错误时不能拿空记录覆盖原记录。
  if (raw === null) return { status: "ready", value: initial() };
  try {
    const value = parse(JSON.parse(raw) as unknown);
    if (value !== null) return { status: "ready", value };
  } catch {
    // 保留损坏的原文，方便用户先另存，再决定是否清除。
  }
  return { status: "invalid", raw };
}

export function reportStorageIssue(store: Store, reason: "invalid" | "unavailable"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("learning-storage-error", { detail: { store, reason } }));
}

/** 浏览器真正成功写入后才能通知界面刷新；null 表示明确清除指定记录。 */
export function commitSnapshot(store: Store, value: object | null): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = stores[store].key;
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    reportStorageIssue(store, "unavailable");
    return false;
  }
  window.dispatchEvent(new CustomEvent(stores[store].event, { detail: value }));
  return true;
}

/** storage 只通知其他文档。恢复浏览器历史缓存时也需重绘，不能反向写入或记录一次访问。 */
export function observeLearningStorage(): () => void {
  const refresh = (key: string | null) => {
    for (const entry of Object.values(stores)) {
      if (key === null || entry.key === key) window.dispatchEvent(new CustomEvent(entry.event));
    }
  };
  function changed(event: StorageEvent) {
    try {
      if (event.storageArea && event.storageArea !== window.localStorage) return;
    } catch {
      // 标签页打开后若权限改变，连 localStorage 属性本身都可能读不到。
      return;
    }
    refresh(event.key);
  }
  function restored(event: PageTransitionEvent) {
    if (event.persisted) refresh(null);
  }
  window.addEventListener("storage", changed);
  window.addEventListener("pageshow", restored);
  return () => {
    window.removeEventListener("storage", changed);
    window.removeEventListener("pageshow", restored);
  };
}
