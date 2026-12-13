import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const key = "ts-py-learning-progress";
const path = "/paths/foundation/variables/";
const backup = {
  lessons: [{ path, title: "变量", completedAt: "2026-01-01", type: "lesson" }],
  bookmarks: [path, "/PyToTS_WEB" + path, "/old/retired-lesson/"],
  quizzes: [{ quizId: "types", score: 2, total: 3, percentage: 0, completedAt: "2026-02-01" }],
  lastVisited: path,
};
const file = (text: string) => ({
  name: "progress.json",
  mimeType: "application/json",
  buffer: Buffer.from(text),
});

test("跨标签收藏、继续学习和明确清除都无需刷新", async ({ context, page }) => {
  await page.goto("bookmarks/");
  const home = await context.newPage();
  await home.goto("./");
  const lesson = await context.newPage();
  await lesson.goto("paths/foundation/variables/");
  const button = lesson.locator("[data-bookmark-path]").first();
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("a.bookmark-card")).toHaveAttribute("href", "/PyToTS_WEB" + path);
  await expect(home.locator("[data-continue-label]")).toHaveText("继续上次");
  await expect(home.locator("[data-continue-link]")).toHaveAttribute("href", "/PyToTS_WEB" + path);
  await page.locator(".danger-zone summary").click();
  const reset = page.locator("[data-reset-step]");
  await reset.click();
  await expect(reset).toHaveAttribute("data-reset-step", "confirm");
  await reset.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-bookmarks-empty]")).toBeVisible();
  await expect(home.locator("[data-continue-label]")).toHaveText("从这里开始");
});

test("键盘打开导入，同名文件可重选，历史收藏和成绩可再次导出", async ({ page }) => {
  await page.goto("bookmarks/");
  const picker = page.locator("[data-pick-backup]");
  const ready = page.waitForEvent("filechooser");
  await picker.press("Enter");
  await (await ready).setFiles(file("invalid"));
  const status = page.locator("[data-import-status]");
  await expect(status).toContainText("导入失败");
  const input = page.locator("[data-import]");
  await expect(input).toHaveValue("");
  for (let i = 0; i < 2; i++) {
    await input.setInputFiles(file(JSON.stringify(backup)));
    await expect(input).toHaveValue("");
    await expect(status).toContainText("导入成功");
  }
  await expect(page.locator("[data-quiz-attempt-count]")).toHaveText("1");
  await expect(page.locator('[data-stat="score"]')).toHaveText("67%");
  await expect(page.locator("a.bookmark-card")).toHaveCount(1);
  await expect(page.locator("a.bookmark-card")).toHaveAttribute("href", "/PyToTS_WEB" + path);
  await expect(page.locator("div.bookmark-card a")).toHaveCount(0);
  await expect(page.locator("div.bookmark-card")).toContainText("旧版收藏");
  const download = page.waitForEvent("download");
  await page.locator("[data-export]").click();
  const data = JSON.parse(readFileSync(await (await download).path(), "utf8"));
  expect(data.bookmarks).toEqual([path, "/old/retired-lesson/"]);
  expect(data.quizAttempts).toHaveLength(1);
});

test("损坏的本机记录不会因自动访问或导入而消失", async ({ page }) => {
  await page.goto("./");
  await page.evaluate((k) => localStorage.setItem(k, "{unfinished"), key);
  await page.goto("paths/foundation/variables/");
  await expect(page.locator("[data-save-notice]")).toContainText("未覆盖");
  await page.goto("bookmarks/");
  await expect(page.locator("[data-read-status]")).toContainText("原始记录");
  await page.locator("[data-import]").setInputFiles(file(JSON.stringify(backup)));
  await expect(page.locator("[data-import-status]")).toContainText("原记录未覆盖");
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe("{unfinished");
  const ready = page.waitForEvent("download");
  await page.locator("[data-export]").click();
  const dl = await ready;
  expect(dl.suggestedFilename()).toContain("unreadable");
  expect(readFileSync(await dl.path(), "utf8")).toBe("{unfinished");
});

test("保存失败时不显示导入成功，清除失败时仍保留旧数据", async ({ page }) => {
  await page.goto("bookmarks/");
  await page.evaluate(
    ({ key, backup }) => {
      localStorage.setItem(key, JSON.stringify(backup));
      const fail = () => {
        throw new DOMException("blocked", "QuotaExceededError");
      };
      Storage.prototype.setItem = fail;
      Storage.prototype.removeItem = fail;
    },
    { key, backup }
  );
  await page.locator("[data-import]").setInputFiles(file(JSON.stringify(backup)));
  const status = page.locator("[data-import-status]");
  await expect(status).toContainText("导入失败");
  const notice = page.locator("[data-save-notice]");
  await notice.getByRole("button").click();
  await page.locator(".danger-zone summary").click();
  await page.locator("[data-reset-step]").click();
  await page.locator("[data-reset-step]").click();
  await expect(status).toContainText("清除失败");
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(JSON.stringify(backup));
});
