/** 可移植的备份格式及其合并规则。这里不读写浏览器，也不依赖页面 DOM。 */
export interface LessonProgress {
  path: string;
  title: string;
  completedAt: string;
  type: "lesson" | "algorithm" | "quiz";
}

export interface QuizResult {
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export interface LearningProgress {
  lessons: LessonProgress[];
  quizzes: QuizResult[];
  /** 旧版只有每组最近一次成绩，升级时以此作为历史起点。 */
  quizAttempts: QuizResult[];
  bookmarks: string[];
  lastVisited: string;
}

export function emptyProgress(): LearningProgress {
  return { lessons: [], quizzes: [], quizAttempts: [], bookmarks: [], lastVisited: "" };
}

/** 旧备份里可能有 Pages 子路径；只在匹配时去掉它，避免改变已有收藏原文。 */
export function normPath(path: string): string {
  const clean = String(path || "").replace(/\/+$/, "");
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  for (const prefix of [base, "/PyToTS_WEB"]) {
    if (prefix && clean.startsWith(prefix + "/")) return clean.slice(prefix.length);
  }
  return clean;
}

function isLesson(value: unknown): value is LessonProgress {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.path === "string" &&
    !!normPath(item.path) &&
    typeof item.title === "string" &&
    typeof item.completedAt === "string" &&
    (item.type === "lesson" || item.type === "algorithm" || item.type === "quiz")
  );
}

function isResult(value: unknown): value is QuizResult {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.quizId === "string" &&
    !!item.quizId.trim() &&
    typeof item.completedAt === "string" &&
    typeof item.score === "number" &&
    Number.isSafeInteger(item.score) &&
    item.score >= 0 &&
    typeof item.total === "number" &&
    Number.isSafeInteger(item.total) &&
    item.total > 0 &&
    item.score <= item.total &&
    typeof item.percentage === "number" &&
    Number.isFinite(item.percentage)
  );
}

// 时间先换算为同一时刻再比较。旧版短日期仍可读，无效日期不应挤掉已知的新记录。
function timeOf(item: { completedAt: string }): number {
  const time = Date.parse(item.completedAt);
  return Number.isFinite(time) ? time : -Infinity;
}

function latest<T extends { completedAt: string }>(items: T[], keyOf: (item: T) => string): T[] {
  const byId = new Map<string, T>();
  for (const item of items) {
    const id = keyOf(item);
    const found = byId.get(id);
    if (!found || timeOf(found) < timeOf(item)) byId.set(id, item);
  }
  return [...byId.values()];
}

function distinctPaths(paths: string[]): string[] {
  const unique = new Map<string, string>();
  for (const path of paths) {
    const key = normPath(path);
    if (key && !unique.has(key)) unique.set(key, path);
  }
  return [...unique.values()];
}

function withPercentage(result: QuizResult): QuizResult {
  // 备份中的百分比是派生值。只信原始分子、分母，避免手改百分比影响平均分。
  return { ...result, percentage: Math.round((result.score / result.total) * 100) };
}

function attemptKey(item: QuizResult): string {
  const time = timeOf(item);
  return JSON.stringify([
    item.quizId,
    Number.isFinite(time) ? time : item.completedAt,
    item.score,
    item.total,
  ]);
}

function assemble(
  lessons: LessonProgress[],
  summaries: QuizResult[],
  history: QuizResult[],
  bookmarks: string[],
  lastVisited: string
): LearningProgress {
  const attempts = new Map<string, QuizResult>();
  // 兼容只带最近成绩的老文件，以及只有部分组保留了完整历史的过渡版本。
  for (const item of [...history, ...summaries])
    attempts.set(attemptKey(item), withPercentage(item));
  const quizAttempts = [...attempts.values()].sort((a, b) => timeOf(a) - timeOf(b));
  return {
    lessons: latest(lessons, (row) => normPath(row.path)),
    quizzes: latest([...summaries.map(withPercentage), ...quizAttempts], (row) => row.quizId),
    quizAttempts,
    bookmarks: distinctPaths(bookmarks),
    lastVisited,
  };
}

/** 分组与课程取时间较新的版本；时间相同保留本地，收藏取并集。 */
export function mergeLearningProgress(
  current: LearningProgress,
  incoming: LearningProgress
): LearningProgress {
  return assemble(
    [...current.lessons, ...incoming.lessons],
    [...current.quizzes, ...incoming.quizzes],
    [...current.quizAttempts, ...incoming.quizAttempts],
    [...current.bookmarks, ...incoming.bookmarks],
    current.lastVisited || incoming.lastVisited
  );
}

export function parseProgress(value: unknown): LearningProgress | null {
  if (typeof value !== "object" || value === null) return null;
  const input = value as Record<string, unknown>;
  if (
    !Array.isArray(input.lessons) ||
    !Array.isArray(input.quizzes) ||
    !Array.isArray(input.bookmarks)
  )
    return null;
  return assemble(
    input.lessons.filter(isLesson),
    input.quizzes.filter(isResult),
    Array.isArray(input.quizAttempts) ? input.quizAttempts.filter(isResult) : [],
    input.bookmarks.filter((path): path is string => typeof path === "string"),
    typeof input.lastVisited === "string" ? input.lastVisited : ""
  );
}

export function parseProgressBlob(text: string): LearningProgress | null {
  try {
    return parseProgress(JSON.parse(text) as unknown);
  } catch {
    return null;
  }
}
