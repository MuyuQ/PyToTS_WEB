import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * 真实浏览器里的可访问性与回归断言。
 *
 * tests/a11y/dist.test.ts 用 jsdom 跑 axe：没有布局与文本渲染，
 * color-contrast / label-content-name-mismatch 这类规则一律落进
 * 「无法判定」，于是永远绿灯（本次审计里算法题库页有 2 条 serious
 * 对比度违规就是这样被漏掉的）。这里用真实 Chromium 补上。
 */

const PAGES = [
  "",
  "algorithms/",
  "practice/quiz/",
  "bookmarks/",
  "algorithms/3sum/",
  "paths/fast-track/",
  "paths/foundation/control-flow/",
];

/** axe-core 的浏览器构建（同步读一次，Node 侧注入，页面无需外网） */
const AXE_SOURCE = readFileSync("node_modules/axe-core/axe.min.js", "utf8");

test.describe("真实浏览器 axe", () => {
  for (const path of PAGES) {
    test(`/${path} 无 serious 违规`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("domcontentloaded");
      if (path === "paths/fast-track/") {
        await page.getByText("展开双语验收代码", { exact: true }).click();
      }
      // 收起的解析里也可能测到宽度；打开前，里面的代码块不应占用 Tab 顺序。
      // Expressive Code 会等 ResizeObserver 读完布局后再给溢出的代码块加键盘焦点。
      // 检查可用性本身，而非等一个固定时长或忽略 axe 的滚动区规则。
      await expect
        .poll(
          () =>
            page
              .locator(".expressive-code pre")
              .evaluateAll(
                (items) =>
                  items.filter(
                    (el) =>
                      !el.closest("details:not([open])") &&
                      el.clientWidth > 0 &&
                      el.scrollWidth > el.clientWidth &&
                      el.tabIndex < 0
                  ).length
              ),
          { message: "横向溢出的代码块应允许键盘聚焦" }
        )
        .toBe(0);
      await page.addScriptTag({ content: AXE_SOURCE });

      const violations = await page.evaluate(async () => {
        const result = await (
          window as unknown as {
            axe: { run: (ctx: Document, opts: unknown) => Promise<{ violations: unknown[] }> };
          }
        ).axe.run(document, { resultTypes: ["violations"] });
        return result.violations as { id: string; impact: string | null }[];
      });

      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(
        serious.map((v) => `${v.id}(${v.impact})`),
        `阻断级违规：${path}`
      ).toEqual([]);
    });
  }
});

test.describe("回归守卫", () => {
  test("窄屏题库筛选真的过滤行（hidden 不能被 display 覆盖）", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("algorithms/");

    const rows = page.locator(".algo-index tbody tr");
    const total = await rows.count();
    expect(total).toBeGreaterThan(30);

    await page.locator('.filter-btn[data-filter="easy"]').click();

    // 不可见行必须真的不可见：历史上 [hidden] 被 @media 里的 display:block 盖掉，
    // 375px 下点任何筛选片列表都不变，而旧的 e2e 只断言「还有可见行」。
    const visible = page.locator(".algo-index tbody tr:visible");
    const visibleCount = await visible.count();
    expect(visibleCount).toBeLessThan(total);
    for (const row of await visible.all()) {
      await expect(row).toHaveAttribute("data-difficulty", "easy");
    }
  });

  test("空态下作答记录表格不渲染（hidden 覆盖回归）", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("bookmarks/");
    await page.locator(".progress-panel details summary").first().click();

    const table = page.locator("table[data-quiz-history]");
    await expect(table).toBeHidden();
  });

  test("测验结果页有样式（类名与 quiz-ui 的产物对齐）", async ({ page }) => {
    await page.goto("practice/quiz/");
    const quiz = page.locator(".quiz-container").first();

    for (let i = 0; i < 12; i++) {
      if (
        await quiz
          .locator(".quiz-result")
          .isVisible()
          .catch(() => false)
      )
        break;
      const option = quiz.locator(".quiz-option").first();
      if ((await option.getAttribute("aria-disabled")) !== "true") await option.click();
      await quiz.locator(".quiz-action-btn").click();
      await page.waitForTimeout(120);
    }

    const score = quiz.locator(".quiz-result-score");
    await expect(score).toBeVisible();
    // 结果是 style 的 `.results-score` 而不是实际产物 `.quiz-result-score` 时，
    // 分数会是 17px 的默认正文字号；这里有固定阶梯值。
    const fontSize = await score.evaluate((el) => getComputedStyle(el).fontSize);
    expect(parseFloat(fontSize)).toBeGreaterThan(30);

    const restart = quiz.locator(".quiz-restart-btn");
    const border = await restart.evaluate((el) => getComputedStyle(el).borderTopStyle);
    expect(border).not.toBe("outset");
  });

  test("提示块标题使用品牌色而非 Starlight 默认紫", async ({ page }) => {
    await page.goto("algorithms/3sum/");
    const tip = page.locator(".starlight-aside--tip .starlight-aside__title").first();
    const color = await tip.evaluate((el) => getComputedStyle(el).color);
    // Starlight 默认是 hsl(281,90%,30%) ≈ rgb(102, 8, 145)
    expect(color).not.toMatch(/^rgb\(102,\s*8,\s*145\)/);
  });

  test("搜索对话框用原生模态并拦住背景滚动链", async ({ page }) => {
    await page.goto("./");
    await page.locator("site-search button[data-open-modal]").click();
    const dialog = page.locator("site-search dialog");
    await expect(dialog).toBeVisible();

    const styles = await dialog.evaluate((el) => {
      const backdrop = getComputedStyle(el, "::backdrop");
      const self = getComputedStyle(el);
      return {
        overscroll: self.overscrollBehavior,
        backdropOverflow: backdrop.overflow,
        backdropOverscroll: backdrop.overscrollBehavior,
        bodyOverflow: getComputedStyle(document.body).overflow,
      };
    });

    expect(styles.overscroll).toBe("contain");
    expect(styles.backdropOverscroll).toBe("contain");
    expect(styles.backdropOverflow).toBe("hidden");
    // 不再用 body overflow 锁滚动：那会移除根滚动条并造成横向位移
    expect(styles.bodyOverflow).not.toBe("hidden");
  });
});
