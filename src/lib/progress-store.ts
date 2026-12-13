/** 页面操作入口。备份格式、合并规则与浏览器读写各自独立，可脱离 DOM 测试。 */
import { allLessonRoutes } from "./curriculum";
import { commitSnapshot, readSnapshot, reportStorageIssue } from "./learning-storage";
import {
  emptyProgress,
  normPath,
  parseProgress,
  type LearningProgress,
  type LessonProgress,
  type QuizResult,
} from "./progress-model";

// 保留原有入口，避免组件和外部调用者跟着目录拆分改路径。
export { mergeLearningProgress, normPath, parseProgressBlob } from "./progress-model";
export type { LearningProgress, LessonProgress, QuizResult } from "./progress-model";

export function readProgressSnapshot() {
  return readSnapshot("progress", parseProgress, emptyProgress);
}

export function getProgress(): LearningProgress {
  const snapshot = readProgressSnapshot();
  return snapshot.status === "ready" ? snapshot.value : emptyProgress();
}

export function trySaveProgress(progress: LearningProgress): boolean {
  return commitSnapshot("progress", progress);
}

export function setProgress(progress: LearningProgress): void {
  trySaveProgress(progress);
}

export function tryClearProgress(): boolean {
  return commitSnapshot("progress", null);
}

export function clearProgress(): void {
  tryClearProgress();
}

function writableProgress(): LearningProgress | null {
  const snapshot = readProgressSnapshot();
  if (snapshot.status === "ready") return snapshot.value;
  reportStorageIssue("progress", snapshot.status);
  return null;
}

/**
 * 标记课程/算法为已完成
 */
export function markAsCompleted(
  path: string,
  title: string,
  type: "lesson" | "algorithm" | "quiz"
): void {
  const progress = writableProgress();
  if (!progress) return;

  // 检查是否已存在
  const existingIndex = progress.lessons.findIndex((l) => normPath(l.path) === normPath(path));
  const lesson: LessonProgress = {
    path,
    title,
    completedAt: new Date().toISOString(),
    type,
  };

  if (existingIndex >= 0) {
    progress.lessons[existingIndex] = lesson;
  } else {
    progress.lessons.push(lesson);
  }

  setProgress(progress);
}

/**
 * 检查是否已完成
 */
export function isCompleted(path: string): boolean {
  const progress = getProgress();
  return progress.lessons.some((l) => normPath(l.path) === normPath(path));
}

/**
 * 保存测验结果
 */
export function saveQuizResult(quizId: string, score: number, total: number): void {
  if (
    !Number.isSafeInteger(score) ||
    !Number.isSafeInteger(total) ||
    !quizId.trim() ||
    total <= 0 ||
    score < 0 ||
    score > total
  )
    return;
  const progress = writableProgress();
  if (!progress) return;
  const percentage = Math.round((score / total) * 100);

  const result: QuizResult = {
    quizId,
    score,
    total,
    percentage,
    completedAt: new Date().toISOString(),
  };

  // 检查是否已存在
  const existingIndex = progress.quizzes.findIndex((q) => q.quizId === quizId);
  if (existingIndex >= 0) {
    progress.quizzes[existingIndex] = result;
  } else {
    progress.quizzes.push(result);
  }
  progress.quizAttempts.push(result);

  setProgress(progress);
}

/**
 * 获取测验结果
 */
export function getQuizResult(quizId: string): QuizResult | null {
  const progress = getProgress();
  return progress.quizzes.find((q) => q.quizId === quizId) || null;
}

/**
 * 添加书签
 */
export function addBookmark(path: string): void {
  const progress = writableProgress();
  if (!progress) return;
  if (!progress.bookmarks.some((item) => normPath(item) === normPath(path))) {
    progress.bookmarks.push(path);
    setProgress(progress);
  }
}

/**
 * 移除书签
 */
export function removeBookmark(path: string): void {
  const progress = writableProgress();
  if (!progress) return;
  progress.bookmarks = progress.bookmarks.filter((b) => normPath(b) !== normPath(path));
  setProgress(progress);
}

/**
 * 检查是否已收藏
 */
export function isBookmarked(path: string): boolean {
  const progress = getProgress();
  return progress.bookmarks.some((item) => normPath(item) === normPath(path));
}

/**
 * 获取所有书签
 */
export function getBookmarks(): string[] {
  const progress = getProgress();
  return progress.bookmarks;
}

/**
 * 更新最后访问时间
 */
export function updateLastVisited(path: string): void {
  const progress = writableProgress();
  if (!progress) return;
  progress.lastVisited = path;
  setProgress(progress);
}

/**
 * 计算总体完成进度
 */
export function calculateOverallProgress(totalLessons: number): number {
  const progress = getProgress();
  if (totalLessons <= 0) return 0;
  const lessonPaths = new Set(allLessonRoutes().map(normPath));
  const completed = new Set(
    progress.lessons
      .filter((item) => lessonPaths.has(normPath(item.path)))
      .map((item) => normPath(item.path))
  );
  return Math.min(100, Math.round((completed.size / totalLessons) * 100));
}

/**
 * 获取完成数量统计
 */
export function getCompletionStats(): {
  totalCompleted: number;
  quizzesTaken: number;
  averageScore: number;
  bookmarksCount: number;
} {
  const progress = getProgress();

  const lessonPaths = new Set(allLessonRoutes().map(normPath));
  const totalCompleted = new Set(
    progress.lessons
      .filter((item) => item.type === "algorithm" || lessonPaths.has(normPath(item.path)))
      .map((item) => normPath(item.path))
  ).size;
  const quizzesTaken = progress.quizAttempts.length;
  const averageScore =
    progress.quizzes.length > 0
      ? Math.round(
          progress.quizzes.reduce((sum, q) => sum + q.percentage, 0) / progress.quizzes.length
        )
      : 0;
  const bookmarksCount = progress.bookmarks.length;

  return {
    totalCompleted,
    quizzesTaken,
    averageScore,
    bookmarksCount,
  };
}
