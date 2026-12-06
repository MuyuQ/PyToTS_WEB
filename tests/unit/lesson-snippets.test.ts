/**
 * 课程代码块守护：每个代码块都能独立通过检查
 *
 * AGENTS.md 要求「所有代码必须本地运行通过」，但此前没有任何机制守护，
 * 课程里存在引用未定义类型、无法独立编译的示例。这里把约定变成测试：
 *   - ts / typescript 代码块：strict 类型检查，转译后交给 node 执行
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

const GUARDED_LESSONS = [
  "foundation/variables",
  "foundation/control-flow",
  "migration/types",
  "migration/generators",
  "advanced/generics",
  "advanced/type-guards",
  "advanced/type-programming",
];

function lessonSource(lesson: string): string {
  return readFileSync(join(process.cwd(), "src/content/docs/paths", `${lesson}.mdx`), "utf8");
}

const snippet = {
  lang: "ts" as const,
  code: "const n = 1;",
  line: 1,
  expectError: false,
  expectThrow: false,
  via: "fence" as const,
};

describe("课程代码块可独立编译或运行", { timeout: 60_000 }, () => {
  it.each(GUARDED_LESSONS)("%s", async (lesson) => {
    expect(await lintSnippets(extractSnippets(lessonSource(lesson)))).toEqual([]);
  });

  it("名单里的课程文件都存在（防 slug 拼错导致空跑）", () => {
    for (const lesson of GUARDED_LESSONS) {
      expect(lessonSource(lesson)).toContain("kind: lesson");
    }
  });
});

describe("snippet-lint 自身契约", { timeout: 60_000 }, () => {
  it("extractSnippets 识别围栏、expect-error / expect-throw 标记与 CodeCompare 属性，并忽略其他语言", () => {
    const source = [
      "```typescript expect-error",
      'const n: number = "x";',
      "```",
      "```typescript expect-throw",
      'throw new Error("x");',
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
    expect(snippets.map((item) => item.lang)).toEqual(["ts", "ts", "python", "python", "ts"]);
    expect(snippets.map((item) => item.via)).toEqual([
      "fence",
      "fence",
      "fence",
      "CodeCompare",
      "CodeCompare",
    ]);
    expect(snippets[0]).toMatchObject({ expectError: true, expectThrow: false });
    expect(snippets[1]).toMatchObject({ expectError: false, expectThrow: true });
    expect(snippets[4]).toMatchObject({ expectError: false, expectThrow: false });
  });

  it("类型错误的代码块会被报出", () => {
    const [errors] = typecheckSnippets(['const n: number = "x";']);
    expect(errors?.[0]).toContain("TS2322");
  });

  it("各代码块是独立模块：同名声明互不冲突", () => {
    const results = typecheckSnippets(["const value = 1;", "const value = 'a';"]);
    expect(results).toEqual([[], []]);
  });

  it("lintSnippets 要求 expect-error 代码块真的报错", async () => {
    expect(
      await lintSnippets([
        { ...snippet, expectError: true },
        { ...snippet, line: 2, code: 'const n: number = "x";' },
      ])
    ).toEqual([
      "L1: 标记了 expect-error，但代码块没有报错——练习题需要真的有错误",
      expect.stringContaining("TS2322"),
    ]);
  });

  it("TS 代码块转译后交给 node 执行：运行失败会被报出，expect-throw 的必须抛错", async () => {
    // 下标越界在 strict 下不报错，运行时才抛 TypeError
    const throws = {
      ...snippet,
      code: 'const pets = [{ name: "a" }];\nconsole.log(pets[9].name);',
    };
    expect(
      await lintSnippets([
        { ...throws, line: 1 },
        { ...throws, line: 2, expectThrow: true },
        { ...snippet, line: 3, expectThrow: true },
      ])
    ).toEqual([
      expect.stringContaining("TypeError"),
      expect.stringContaining("L3: 标记了 expect-throw"),
    ]);
  });

  it("Python 代码块会实际执行，运行报错会被报出", async () => {
    const broken = { ...snippet, lang: "python" as const, code: "1 / 0" };
    expect(
      await lintSnippets([
        { ...broken, line: 1 },
        { ...broken, line: 2, expectThrow: true },
      ])
    ).toEqual([expect.stringContaining("ZeroDivisionError")]);
  });

  it("正常结束的代码块没有问题；带错误行的不做执行检查", async () => {
    // 后两段代码在运行时都会抛错，但出错的行本来就是故意写错的
    expect(
      await lintSnippets([
        snippet,
        { ...snippet, lang: "python" as const, code: "print(1 + 1)" },
        { ...snippet, expectError: true, code: 'const n: number = "x";' },
        {
          ...snippet,
          code: '// @ts-expect-error\nconst n: number = "x";\nconsole.log(n.toFixed(2));',
        },
      ])
    ).toEqual([]);
  });
});
