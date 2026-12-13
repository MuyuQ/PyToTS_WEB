import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { observeLearningStorage } from "../../src/lib/learning-storage";
import { getChecks, setCheck } from "../../src/lib/practice-check";
import {
  addBookmark,
  getBookmarks,
  getProgress,
  isBookmarked,
  isCompleted,
  markAsCompleted,
  mergeLearningProgress,
  normPath,
  parseProgressBlob,
  readProgressSnapshot,
  removeBookmark,
  saveQuizResult,
  setProgress,
  tryClearProgress,
  trySaveProgress,
  updateLastVisited,
  type LearningProgress,
} from "../../src/lib/progress-store";

const KEY = "ts-py-learning-progress";
const CHECKS = "ts-py-practice-checks";
const BASE = "/PyToTS_WEB";
const PATH = "/paths/migration/types/";
const blank = (): LearningProgress => ({
  lessons: [],
  quizzes: [],
  quizAttempts: [],
  bookmarks: [],
  lastVisited: "",
});
const result = (completedAt: string, score: number, total = 3) => ({
  quizId: "types",
  completedAt,
  score,
  total,
  percentage: 0,
});

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("跨版本的进度与备份", () => {
  it("旧子路径、尾斜杠和无尾斜杠指向同一课程，首条收藏保存原文", () => {
    expect(normPath(BASE + PATH)).toBe(normPath(PATH));
    expect(normPath(PATH + "/")).toBe(normPath(PATH));
    expect(normPath("/other" + PATH)).not.toBe(normPath(PATH));
    addBookmark(BASE + PATH);
    addBookmark(PATH);
    expect(getBookmarks()).toEqual([BASE + PATH]);
    expect(isBookmarked(PATH.slice(0, -1))).toBe(true);
    removeBookmark(PATH);
    expect(getBookmarks()).toEqual([]);
    markAsCompleted(PATH, "原名", "lesson");
    markAsCompleted(BASE + PATH, "新名", "lesson");
    expect(getProgress().lessons).toHaveLength(1);
    expect(isCompleted(PATH.slice(0, -1))).toBe(true);
  });

  it("按时区换算后的时间选最新版本，不让损坏的日期覆盖有效记录", () => {
    const current = blank();
    current.quizzes = [result("2026-05-01T00:00:00Z", 2)];
    const incoming = blank();
    incoming.quizzes = [result("2026-05-01T07:59:00+08:00", 1), result("unknown", 0)];
    const merged = mergeLearningProgress(current, incoming);
    expect(merged.quizzes[0].score).toBe(2);
    expect(merged.quizzes[0].percentage).toBe(67);
    expect(merged.quizAttempts.map((row) => row.score)).toEqual([0, 1, 2]);
    expect(current.quizzes[0].percentage).toBe(0);
  });

  it("合并按实际时间排序，保留同分不同题量，重复导入不重复计次", () => {
    const current = blank();
    current.quizAttempts = [result("2026-02-02", 1, 3)];
    const incoming = blank();
    incoming.quizAttempts = [
      result("2026-02-02T08:00:00+08:00", 1, 3),
      result("2026-02-02", 1, 4),
      result("2026-01-30", 1, 2),
    ];
    const merged = mergeLearningProgress(current, incoming);
    expect(merged.quizAttempts.map((row) => row.total)).toEqual([2, 3, 4]);
    expect(mergeLearningProgress(merged, incoming)).toEqual(merged);
  });

  it("保留旧组最近成绩，允许较新历史修正摘要与百分比", () => {
    const old = result("2026-01-01", 3);
    const input = {
      ...blank(),
      quizzes: [old, { ...old, quizId: "other" }],
      quizAttempts: [result("2026-03-01", 1), { ...old, total: 0 }],
      bookmarks: [PATH, BASE + PATH, PATH.slice(0, -1)],
    };
    const restored = parseProgressBlob(JSON.stringify(input))!;
    expect(restored.quizzes.map((row) => row.percentage)).toEqual([33, 100]);
    expect(restored.quizAttempts).toHaveLength(3);
    expect(restored.bookmarks).toEqual([PATH]);
    expect(parseProgressBlob(JSON.stringify(restored))).toEqual(restored);
  });
});

describe("浏览器读写边界", () => {
  it("无法重新读出的成绩不写入，不通知其他视图", () => {
    const updated = vi.fn();
    window.addEventListener("progress-updated", updated);
    try {
      saveQuizResult("types", 1, Number.MAX_SAFE_INTEGER + 1);
      saveQuizResult(" ", 2, 3);
      saveQuizResult("types", 2.5, 3);
      expect(localStorage.getItem(KEY)).toBeNull();
      expect(updated).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("progress-updated", updated);
    }
  });

  it("无法读出原始记录时，自动访问、收藏、完成和测验都不覆盖它", () => {
    localStorage.setItem(KEY, "{broken");
    expect(readProgressSnapshot()).toEqual({ status: "invalid", raw: "{broken" });
    updateLastVisited(PATH);
    addBookmark(PATH);
    removeBookmark(PATH);
    markAsCompleted(PATH, "类型", "lesson");
    saveQuizResult("types", 1, 1);
    expect(localStorage.getItem(KEY)).toBe("{broken");
    expect(tryClearProgress()).toBe(true);
    expect(readProgressSnapshot()).toEqual({ status: "ready", value: blank() });
  });

  it("存储读取被拒绝时不能拿空对象替代旧数据写回", () => {
    const write = vi.spyOn(Storage.prototype, "setItem");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("disabled");
    });
    expect(readProgressSnapshot().status).toBe("unavailable");
    updateLastVisited(PATH);
    expect(setCheck(PATH + "#0", "correct")).toEqual({});
    expect(write).not.toHaveBeenCalled();
  });

  it("写入与移除失败时保留原状态，不派发成功事件", () => {
    setProgress({ ...blank(), bookmarks: [PATH] });
    setCheck(PATH + "#0", "correct");
    const saved = vi.fn();
    const issue = vi.fn();
    window.addEventListener("progress-updated", saved);
    window.addEventListener("learning-storage-error", issue);
    try {
      const fail = () => {
        throw new Error("quota");
      };
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(fail);
      vi.spyOn(Storage.prototype, "removeItem").mockImplementation(fail);
      expect(trySaveProgress(blank())).toBe(false);
      expect(tryClearProgress()).toBe(false);
      expect(setCheck(PATH + "#0", null)).toEqual(getChecks());
      expect(getBookmarks()).toEqual([PATH]);
      expect(saved).not.toHaveBeenCalled();
      expect(issue).toHaveBeenCalledTimes(3);
    } finally {
      window.removeEventListener("progress-updated", saved);
      window.removeEventListener("learning-storage-error", issue);
    }
  });

  it("只同步同源本地记录，恢复缓存时重绘，不触发额外写入", () => {
    const stop = observeLearningStorage();
    const progress = vi.fn();
    const checks = vi.fn();
    const write = vi.spyOn(Storage.prototype, "setItem");
    window.addEventListener("progress-updated", progress);
    window.addEventListener("practice-check-updated", checks);
    try {
      const fire = (key: string | null, storageArea = localStorage) =>
        window.dispatchEvent(new StorageEvent("storage", { key, storageArea }));
      fire("other");
      fire(KEY, sessionStorage);
      fire(KEY);
      expect(progress).toHaveBeenCalledTimes(1);
      expect(checks).not.toHaveBeenCalled();
      fire(CHECKS);
      fire(null);
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: false }));
      stop();
      fire(KEY);
      expect(progress).toHaveBeenCalledTimes(3);
      expect(checks).toHaveBeenCalledTimes(3);
      expect(write).not.toHaveBeenCalled();
    } finally {
      stop();
      window.removeEventListener("progress-updated", progress);
      window.removeEventListener("practice-check-updated", checks);
    }
  });
});
