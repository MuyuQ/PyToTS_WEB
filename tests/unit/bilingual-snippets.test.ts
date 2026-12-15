import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractSnippets, lintSnippets, typecheckSnippets } from "../../scripts/snippet-lint.mjs";

const root = join(process.cwd(), "src/content/docs");
const docs = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => {
    const source = readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");
    const pairs = extractSnippets(source).filter((block) => block.via === "CodeCompare");
    return { path: file.replaceAll("\\", "/"), source, pairs };
  });

type Block = ReturnType<typeof extractSnippets>[number];

/** 合并送检，复用 TS 编译环境；报错时还原到对应文件、语言和行号。 */
async function checkAll(groups: { path: string; blocks: Block[] }[]) {
  const samples = groups.flatMap(({ path, blocks }) =>
    blocks.map((block) => ({ ...block, label: path + ":" + block.line + " " + block.lang }))
  );
  expect(samples.length).toBeGreaterThan(0);
  const errors = await lintSnippets(samples.map((block, i) => ({ ...block, line: i + 1 })));
  expect(
    errors.map((message) => message.replace(/^L(\d+)/, (_, n) => samples[Number(n) - 1].label))
  ).toEqual([]);
}

describe("双语示例", { timeout: 120_000 }, () => {
  it("每个对照块均能提取两列，TypeScript 块级代码保留缩进", () => {
    for (const { path, source, pairs } of docs) {
      const count = source.match(/<CodeCompare\b/g)?.length ?? 0;
      expect(
        pairs.map((item) => item.lang),
        path
      ).toEqual(Array(count).fill(["python", "ts"]).flat());
      for (const block of pairs.filter((item) => item.lang === "ts")) {
        // 捕获多行模板字面量里紧随顶层块声明的未缩进行。
        expect(block.code, path + ":" + block.line).not.toMatch(/^[^\s].*\{[ \t]*\n[^\s}]/m);
      }
    }
  });

  it("课程和手册的双栏示例可以运行；类型错误演示只报参数不匹配", async () => {
    const wrongCalls: string[] = [];
    const groups = docs
      .filter(({ path }) => !path.startsWith("algorithms/"))
      .map(({ path, pairs }) => {
        // 速成课的三组代码按题意合并为一个程序：定义、校验、验收。
        if (path === "paths/fast-track.mdx") {
          const blocks = pairs.slice(0, 2).map((first) => ({
            ...first,
            code: pairs
              .filter((part) => part.lang === first.lang)
              .map((part) => part.code)
              .join("\n"),
          }));
          return { path, blocks };
        }
        const blocks = pairs.filter((block) => {
          if (block.lang !== "ts" || !block.code.includes("// TS2345")) return true;
          wrongCalls.push(block.code);
          return false;
        });
        return { path, blocks };
      });
    expect(wrongCalls).toHaveLength(2);
    for (const diagnostics of typecheckSnippets(wrongCalls)) {
      expect(diagnostics).toEqual([expect.stringContaining("TS2345")]);
    }
    await checkAll(groups);
  });

  it("算法页逐题执行双语实现，而非依赖函数上下文的对照片段", async () => {
    const algorithms = docs.filter(({ source }) => /^kind: algorithm$/m.test(source));
    await checkAll(
      algorithms.map(({ path, source }) => {
        const section = source.match(/^## 双语实现\n[\s\S]*?<\/Tabs>/m);
        expect(section, path).not.toBeNull();
        const offset = source.slice(0, section!.index).split("\n").length - 1;
        const blocks = extractSnippets(section![0].replace(/^ {4}/gm, "")).map((block) => ({
          ...block,
          line: block.line + offset,
        }));
        expect(
          blocks.map((block) => block.lang),
          path
        ).toEqual(["python", "ts"]);
        return { path, blocks };
      })
    );
  });
});
