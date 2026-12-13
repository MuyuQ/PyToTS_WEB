/**
 * 内容规范检查（纳入 npm run check）：
 * 1. 标题中不允许出现 emoji（标题体系保持专业、目录可扫视）
 * 2. 不允许根相对内部链接（子路径部署下会 404，必须使用相对链接）
 * 3. frontmatter 必填字段（与 src/content.config.ts 的 lesson/algorithm 约束对齐）
 * 4. CodeCompare 只用于短代码对（≤20 行、单行 ≤48 字符），超限改上下排列
 * 5. 正文不允许出现工具输出的结尾标记（写文件时连 "(End of file …)" 一起抄进去，会原样渲染到页面上）
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = join(process.cwd(), "src", "content", "docs");
const EMOJI =
  // eslint-disable-next-line no-misleading-character-class -- emoji 匹配需要这些码位范围
  /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{2B00}-\u{2BFF}]/u;

export const CODE_COMPARE_MAX_LINES = 20;
export const CODE_COMPARE_MAX_LINE_LENGTH = 48;

// 与 config.ts superRefine 对齐：kind 决定必填字段
const REQUIRED_BY_KIND = {
  lesson: ["level", "topic", "difficulty", "prerequisites", "python_tags", "ts_tags"],
  algorithm: ["difficulty", "tags"],
};

/** 课程必备的教学闭环元素（新增课程时别把出口和自检弄丢） */
const LESSON_ELEMENTS = [
  { label: "练一练出口", re: /\*\*练一练：\*\*/ },
  { label: "自测清单", re: /^## 自测清单$/m },
];

/** 题解九段加厚模板，见 docs/algorithms-AGENTS.md */
const ALGORITHM_SECTIONS = [
  "问题描述",
  "暴力解与瓶颈",
  "思路分析",
  "复杂度分析",
  "双语实现",
  "差异点评",
  "常见错误分析",
  "面试变体",
  "面试追问",
];

/** 工具输出残留：整行只有一条括号说明（读文件/替换失败时工具附带的提示） */
const TOOL_OUTPUT_FOOTER =
  /^\s*\((?:(?:End of file|Output truncated|No content)[^()\n]*|The (?:file|string|path|tool) [^()\n]{1,80})\)\s*$/;

/**
 * 按分类守护教学模板。只在真实内容路径上生效，合成路径（单测）不触发，
 * 这样 lintLines 仍是纯函数，也不会误伤 handbook/索引页等 kind: page 的内容。
 */
function lintTeachingElements(rel, kind, text, issues) {
  const path = rel.split(sep).join("/");
  // 路径/分组入口页不参与教学序列，即便 frontmatter 标了 lesson 也不要求闭环元素
  const name = path.split("/").pop() ?? "";
  if (name === "index.mdx" || name === "index.md") return;
  if (path.includes("/paths/") && kind === "lesson") {
    for (const { label, re } of LESSON_ELEMENTS) {
      if (!re.test(text)) issues.push(`${rel}:1 课程缺少教学元素: ${label}`);
    }
  }
  if (path.includes("/algorithms/") && kind === "algorithm") {
    for (const section of ALGORITHM_SECTIONS) {
      if (!new RegExp(`^## .*${section}`, "m").test(text)) {
        issues.push(`${rel}:1 题解缺少必备小节: ${section}`);
      }
    }
    if (!/<details>/.test(text)) {
      issues.push(`${rel}:1 题解追问未折叠，学员没有先想再看的空隙`);
    }
  }
}

function parseFrontmatter(text) {
  if (!text.startsWith("---")) return {};
  const end = text.indexOf("\n---", 3);
  if (end === -1) return {};
  const data = {};
  for (const line of text.slice(3, end).split("\n")) {
    const match = line.match(/^([A-Za-z_][\w-]*)\s*:/);
    if (match) data[match[1]] = true;
  }
  const kindMatch = text.slice(3, end).match(/^kind\s*:\s*['"]?(\w+)/m);
  if (kindMatch) data.kind = kindMatch[1];
  return data;
}

/** 解析 CodeCompare 属性里的模板字面量（处理 \` 与 \${ 转义） */
function templateLiteralContent(block, attrStart) {
  const backtick = block.indexOf("`", attrStart);
  if (backtick === -1) return null;
  let out = "";
  let i = backtick + 1;
  while (i < block.length) {
    const ch = block[i];
    if (ch === "\\") {
      const next = block[i + 1];
      if (next === "`" || next === "$" || next === "\\") out += next;
      else out += ch + (next ?? "");
      i += 2;
      continue;
    }
    if (ch === "`") return out;
    out += ch;
    i += 1;
  }
  return out;
}

/** CodeCompare 只用于短代码对；超限的对照改上下排列的普通代码块 */
function lintCodeCompare(rel, text, issues) {
  // 多行属性写法：结束标记须在行首缩进处（避免模板字符串内部的 /> 提前截断匹配）
  const blockRe = /<CodeCompare\s*\n[\s\S]*?\n\s*\/>/g;
  // 单行属性写法：此前漏检，现纳入同一套行数/行长约束
  const inlineRe = /<CodeCompare\s+[^\n]*\/>/g;
  for (const re of [blockRe, inlineRe]) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      const block = match[0];
      for (const name of ["py", "ts"]) {
        const attr = new RegExp(`\\b${name}=\\{`).exec(block);
        if (!attr) continue;
        const content = templateLiteralContent(block, attr.index + attr[0].length - 1);
        if (content === null) continue;
        const lines = content.replace(/^\n+|\n+$/g, "").split("\n");
        const maxLen = Math.max(...lines.map((l) => l.length), 0);
        const lineNo = text.slice(0, match.index).split("\n").length;
        if (lines.length > CODE_COMPARE_MAX_LINES) {
          issues.push(
            `${rel}:${lineNo} CodeCompare 超过 ${CODE_COMPARE_MAX_LINES} 行（${lines.length} 行），请改为上下排列的代码块`
          );
        }
        if (maxLen > CODE_COMPARE_MAX_LINE_LENGTH) {
          issues.push(
            `${rel}:${lineNo} CodeCompare [${name}] 单行 ${maxLen} 字符，超过 ${CODE_COMPARE_MAX_LINE_LENGTH}，请改为上下排列的代码块`
          );
        }
      }
    }
  }
}

/**
 * 检查单个内容文件的文本，返回问题描述列表（纯函数，可单测）。
 */
export function lintLines(rel, text) {
  const issues = [];
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    const loc = `${rel}:${index + 1}`;
    if (/^#{1,6}\s/.test(line) && EMOJI.test(line)) {
      issues.push(`${loc} 标题含 emoji: ${line.trim().slice(0, 60)}`);
    }
    for (const match of line.matchAll(/\]\((\/[^)\s]*)\)/g)) {
      issues.push(`${loc} 根相对链接（请改为相对链接）: ${match[1]}`);
    }
    for (const match of line.matchAll(/<a\s+[^>]*href="(\/[^"]*)"/g)) {
      issues.push(`${loc} 根相对链接（请改为相对链接）: ${match[1]}`);
    }
    if (TOOL_OUTPUT_FOOTER.test(line)) {
      issues.push(`${loc} 工具输出残留被写进正文（会原样渲染到页面上）: ${line.trim()}`);
    }
  });

  const frontmatter = parseFrontmatter(text);
  const required = REQUIRED_BY_KIND[frontmatter.kind] ?? [];
  for (const field of required) {
    if (!frontmatter[field]) {
      issues.push(`${rel}:1 frontmatter 缺少必填字段: ${field}（kind=${frontmatter.kind}）`);
    }
  }
  lintCodeCompare(rel, text, issues);
  lintTeachingElements(rel, frontmatter.kind, text, issues);
  return issues;
}

const toPosix = (p) => p.split(sep).join("/");

function collectFiles(dir, files) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collectFiles(full, files);
    else if (name.endsWith(".mdx") || name.endsWith(".md")) files.push(full);
  }
  return files;
}

function main() {
  const files = collectFiles(DOCS, []);
  const issues = [];
  for (const file of files) {
    const rel = toPosix(relative(process.cwd(), file));
    issues.push(...lintLines(rel, readFileSync(file, "utf8")));
  }

  if (issues.length) {
    console.error(`content-lint: ${issues.length} 个问题`);
    for (const issue of issues) console.error("  " + issue);
    process.exit(1);
  }
  console.log(`content-lint: ${files.length} 个内容文件全部通过`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
