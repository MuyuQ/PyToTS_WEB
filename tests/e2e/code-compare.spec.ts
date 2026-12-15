import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

/**
 * 双语对照组件并排时，每个面板只有 28~37 个字符宽，而内容规范允许单行 48 个字符。
 * 此前面板靠横向滚动，长行的后半截藏在滚动条后面，对照少了半截。
 * 现在长行自动折行：任何宽度下面板都不应出现横向溢出。
 */

// 单行最长的题解与课程（CodeCompare 的 48 字符上限附近），外加一篇短对照的课程
const PAGES = [
  "paths/preparation/",
  "algorithms/number-of-islands/",
  "paths/advanced/generics/",
  "paths/foundation/control-flow/",
];

// 宽屏、常见笔记本、平板横屏、手机
const WIDTHS = [1920, 1280, 1024, 390];

test.describe("双语对照组件", () => {
  for (const path of PAGES) {
    for (const width of WIDTHS) {
      test(`${path} 在 ${width}px 宽度下代码完整可见`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);

        const panes = page.locator(".code-compare__pane pre");
        expect(await panes.count(), "页面里没有对照组件").toBeGreaterThan(0);

        const clipped = await panes.evaluateAll((nodes) =>
          nodes
            .map((node) => node as HTMLElement)
            .filter((node) => node.scrollWidth > node.clientWidth)
            .map((node) => (node.textContent ?? "").trim().slice(0, 40))
        );
        expect(clipped, "面板出现横向滚动条，有代码显示不全").toEqual([]);

        // 只查 scrollWidth 测不到正文样式带来的竖向偏移：同时量色条、标题与首行。
        const misaligned = await page.locator(".code-compare__grid").evaluateAll((grids) =>
          grids.flatMap((grid, i) => {
            const [py, ts] = Array.from(grid.querySelectorAll(".code-compare__pane"));
            const rect = (el: Element) => el.getBoundingClientRect();
            const header = (pane: Element) => rect(pane.querySelector(".code-compare__header")!);
            const first = (pane: Element) => rect(pane.querySelector(".ec-line")!);
            const gap = (pane: Element) =>
              rect(pane.querySelector("pre")!).top - header(pane).bottom;
            const offsets = [gap(py), gap(ts)];
            if (window.matchMedia("(min-width: 56rem)").matches) {
              offsets.push(
                rect(ts).top - rect(py).top,
                header(ts).top - header(py).top,
                first(ts).top - first(py).top,
                rect(ts).left - rect(py).right - 1
              );
            } else {
              offsets.push(rect(ts).top - rect(py).bottom - 1, rect(ts).left - rect(py).left);
            }
            return offsets.some((offset) => Math.abs(offset) > 0.5) ? [{ i, offsets }] : [];
          })
        );
        expect(misaligned, "两栏未对齐或代码区存在额外间距").toEqual([]);

        // 折行不应撑破页面
        const pageOverflow = await page.evaluate(
          () => document.scrollingElement!.scrollWidth - window.innerWidth
        );
        expect(pageOverflow, "页面出现横向滚动").toBeLessThanOrEqual(0);
      });
    }
  }
});

test("对照代码显示与复制均保留 MDX 里的原始缩进和首行注释", async ({ page }) => {
  const { extractSnippets } = await import("../../scripts/snippet-lint.mjs");
  for (const path of [
    "paths/preparation/index",
    "paths/migration/modules",
    "algorithms/number-of-islands",
  ]) {
    const source = readFileSync(`src/content/docs/${path}.mdx`, "utf8").replaceAll("\r\n", "\n");
    const expected = extractSnippets(source)
      .filter((block) => block.via === "CodeCompare")
      .map((block) => block.code);
    expect(expected.length, path).toBeGreaterThan(0);
    await page.goto(path.replace(/\/index$/, "") + "/");
    const panes = page.locator(".code-compare__pane");
    const displayed = await panes.evaluateAll((nodes) =>
      nodes.map((node) =>
        Array.from(node.querySelectorAll(".ec-line .code"), (line) => line.textContent).join("\n")
      )
    );
    expect(displayed, path).toEqual(expected);
    // Expressive Code 的复制按钮用 DEL 保存换行。
    const copied = await panes
      .locator("button[data-code]")
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getAttribute("data-code")?.replaceAll("\x7f", "\n"))
      );
    expect(copied, path).toEqual(expected);
  }
});
