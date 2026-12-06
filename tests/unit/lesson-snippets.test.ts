/**
 * 课程代码块守护：每个代码块都能独立通过检查
 *
 * AGENTS.md 要求「所有代码必须本地运行通过」，但此前没有任何机制守护，
 * 课程里存在引用未定义类型、无法独立编译的示例。这里把约定变成测试：
 *   - ts / typescript 代码块：strict 类型检查
 *   - python 代码块：实际执行
 *
 * GUARDED_LESSONS 是「已按自洽标准整理过」的课程名单，整理一篇纳入一篇。
 * 历史课程里有跨代码块续写的片段（后一块沿用前一块的变量），不在名单内；
 * 新写的课程必须直接进名单。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractSnippets, lintSnippets, typecheckSnippets } from "../../scripts/snippet-lint.mjs";

const GUARDED_LESSONS = ["advanced/generics", "advanced/type-programming"];

function lessonSource(lesson: string): string {
  return readFileSync(join(process.cwd(), "src/content/docs/paths", `${lesson}.mdx`), "utf8");
}

describe("课程代码块可独立编译或运行", { timeout: 60_000 }, () => {
  it.each(GUARDED_LESSONS)("%s", (lesson) => {
    expect(lintSnippets(extractSnippets(lessonSource(lesson)))).toEqual([]);
  });

  it("名单里的课程文件都存在（防 slug 拼错导致空跑）", () => {
    for (const lesson of GUARDED_LESSONS) {
      expect(lessonSource(lesson)).toContain("kind: lesson");
    }
  });
});

describe("snippet-lint 自身契约", { timeout: 60_000 }, () => {
  it("extractSnippets 识别围栏、expect-error 标记与 CodeCompare 属性，并忽略其他语言", () => {
    const source = [
      "```typescript expect-error",
      'const n: number = "x";',
      "```",
      "```python",
      "print(1)",
      "```",
      "```bash",
      "echo hi",
      "```",
      "<CodeCompare",
      "  py={`x = 1`}",
      "  ts={`const x = 1;`}",
      "/>",
    ].join("\n");
    const snippets = extractSnippets(source);
    expect(snippets.map((snippet) => snippet.lang)).toEqual(["ts", "python", "python", "ts"]);
    expect(snippets.map((snippet) => snippet.via)).toEqual([
      "fence",
      "fence",
      "CodeCompare",
      "CodeCompare",
    ]);
    expect(snippets[0]?.expectError).toBe(true);
    expect(snippets[1]?.expectError).toBe(false);
  });

  it("类型错误的代码块会被报出", () => {
    const [errors] = typecheckSnippets(['const n: number = "x";']);
    expect(errors?.[0]).toContain("TS2322");
  });

  it("各代码块是独立模块：同名声明互不冲突", () => {
    const results = typecheckSnippets(["const value = 1;", "const value = 'a';"]);
    expect(results).toEqual([[], []]);
  });

  it("lintSnippets 要求 expect-error 代码块真的报错", () => {
    const passing = {
      lang: "ts" as const,
      code: "const n = 1;",
      line: 1,
      expectError: true,
      via: "fence" as const,
    };
    expect(lintSnippets([passing])).toEqual([
      "L1: 标记了 expect-error，但代码块没有报错——练习题需要真的有错误",
    ]);
    const failing = { ...passing, expectError: false, code: 'const n: number = "x";' };
    expect(lintSnippets([failing])[0]).toContain("TS2322");
  });

  it("Python 代码块会实际执行，运行报错会被报出", () => {
    const ok = {
      lang: "python" as const,
      code: "print(1 + 1)",
      line: 1,
      expectError: false,
      via: "fence" as const,
    };
    const broken = { ...ok, code: "1 / 0" };
    expect(lintSnippets([ok])).toEqual([]);
    expect(lintSnippets([broken])[0]).toContain("ZeroDivisionError");
  });
});
