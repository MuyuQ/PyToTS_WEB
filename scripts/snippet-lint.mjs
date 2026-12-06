/**
 * 课程代码块校验（被 tests/unit/lesson-snippets.test.ts 导入）
 *
 * AGENTS.md 要求「所有代码必须本地运行通过」，但此前没有任何机制守护：
 * 课程里存在引用未定义类型、无法独立编译的示例。这里把约定变成检查——
 * 每个代码块视为一个独立文件：
 *   - ts / typescript 代码块：typescript 编译器 API，strict 类型检查
 *   - python 代码块：交给 python3 执行
 *
 * 两条书写约定：
 *   - 故意写错的单行，在上一行加 `// @ts-expect-error`：错误被压住，
 *     而一旦该行不再报错，这条注释自己会报错，示例不会过期
 *   - 整块都是错的示例（「找错误」练习），在围栏信息串里加 `expect-error`：
 *   ```typescript expect-error
 *     检查器要求这类代码块**必须**报错，防止练习题其实没有错误
 *
 * CodeCompare 组件的 py / ts 属性同样视为代码块。
 */
import { execFileSync } from "node:child_process";
import ts from "typescript";

const pythonBinary = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");

/**
 * @typedef {Object} Snippet
 * @property {"ts" | "python"} lang
 * @property {string} code
 * @property {number} line 围栏起始行（1 起）
 * @property {boolean} expectError
 * @property {"fence" | "CodeCompare"} via
 */

const FENCE = /^```(\w*)([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm;
const COMPARE_BLOCK = /<CodeCompare\s*\n[\s\S]*?\n\s*\/>/g;

/** 模板字面量内容（处理 \` 与 \${ 转义），与 content-lint.mjs 的解析保持一致 */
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
  return null;
}

/**
 * 从 MDX 源码提取受检代码块，按出现顺序返回。
 * @param {string} source
 * @returns {Snippet[]}
 */
export function extractSnippets(source) {
  /** @type {Snippet[]} */
  const snippets = [];

  const lineAt = (index) => source.slice(0, index).split("\n").length;

  for (const match of source.matchAll(FENCE)) {
    const lang = match[1];
    const meta = match[2];
    const kind =
      lang === "python" ? "python" : lang === "ts" || lang === "typescript" ? "ts" : null;
    if (!kind) continue;
    snippets.push({
      lang: kind,
      code: match[3],
      line: lineAt(match.index),
      expectError: /\bexpect-error\b/.test(meta),
      via: "fence",
    });
  }

  for (const match of source.matchAll(COMPARE_BLOCK)) {
    const block = match[0];
    for (const name of ["py", "ts"]) {
      const attr = new RegExp(`\\b${name}=\\{`).exec(block);
      if (!attr) continue;
      const code = templateLiteralContent(block, attr.index + attr[0].length - 1);
      if (code === null) continue;
      snippets.push({
        lang: name === "py" ? "python" : "ts",
        code,
        line: lineAt(match.index),
        expectError: false,
        via: "CodeCompare",
      });
    }
  }

  return snippets.sort((a, b) => a.line - b.line);
}

/**
 * 对一批 TypeScript 代码块做 strict 类型检查。
 * 所有代码块放进同一个编译程序：标准库只解析一次，整体耗时与块数基本无关。
 * @param {string[]} codes
 * @returns {string[][]} 与 codes 一一对应的诊断信息
 */
export function typecheckSnippets(codes) {
  // 没有 import/export 的文件是全局脚本，各代码块的同名声明会互相冲突；
  // 补一行空导出把每个代码块变成独立模块（追加在末尾，不影响行号）
  const modules = codes.map((code) => `${code}\nexport {};\n`);
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    // 课程里有 Node.js 与浏览器两种运行环境，两边的全局类型都需要
    types: ["node"],
  };
  const names = modules.map((_, index) => `/__snippet__/${index}.ts`);
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, version, ...rest) => {
    const index = names.indexOf(name);
    return index >= 0
      ? ts.createSourceFile(name, modules[index], version, true)
      : getSourceFile(name, version, ...rest);
  };
  const program = ts.createProgram(names, options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  /** @type {string[][]} */
  const bySnippet = codes.map(() => []);
  for (const diagnostic of diagnostics) {
    const index = names.indexOf(diagnostic.file?.fileName ?? "");
    if (index < 0) continue; // 全局诊断（缺类型包等）不算到某个代码块头上
    const position = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start ?? 0);
    bySnippet[index].push(
      `L${position.line + 1}:${position.character + 1} TS${diagnostic.code} ${ts.flattenDiagnosticMessageText(
        diagnostic.messageText,
        " "
      )}`
    );
  }
  return bySnippet;
}

/**
 * 执行一个 Python 代码块，返回 null 表示成功，否则返回错误摘要。
 * @param {string} code
 * @returns {string | null}
 */
export function runPythonSnippet(code) {
  try {
    execFileSync(pythonBinary, ["-X", "utf8", "-I", "-c", code], {
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 8000,
    });
    return null;
  } catch (error) {
    const stderr = String(error.stderr ?? "")
      .trim()
      .split("\n");
    return stderr.slice(-2).join(" | ");
  }
}

/**
 * 校验一批代码块，返回问题列表（空数组表示全部通过）。
 * @param {Snippet[]} snippets
 * @returns {string[]}
 */
export function lintSnippets(snippets) {
  const issues = [];
  const tsIndices = snippets
    .map((snippet, index) => (snippet.lang === "ts" ? index : -1))
    .filter((i) => i >= 0);
  const diagnostics = typecheckSnippets(tsIndices.map((index) => snippets[index].code));

  tsIndices.forEach((snippetIndex, position) => {
    const snippet = snippets[snippetIndex];
    const errors = diagnostics[position];
    if (snippet.expectError && errors.length === 0) {
      issues.push(`L${snippet.line}: 标记了 expect-error，但代码块没有报错——练习题需要真的有错误`);
    } else if (!snippet.expectError && errors.length > 0) {
      issues.push(`L${snippet.line}: ${errors.slice(0, 3).join(" || ")}`);
    }
  });

  for (const snippet of snippets) {
    if (snippet.lang !== "python") continue;
    const error = runPythonSnippet(snippet.code);
    if (snippet.expectError && error === null) {
      issues.push(
        `L${snippet.line}: 标记了 expect-error，但 Python 代码块正常运行——练习题需要真的会抛错`
      );
    } else if (!snippet.expectError && error !== null) {
      issues.push(`L${snippet.line}: ${error}`);
    }
  }

  return issues;
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isMain) {
  const { readFileSync, statSync, readdirSync } = await import("node:fs");
  const { join } = await import("node:path");

  /** @param {string} path @returns {string[]} */
  const collect = (path) =>
    statSync(path).isDirectory()
      ? readdirSync(path).flatMap((name) => collect(join(path, name)))
      : path.endsWith(".mdx")
        ? [path]
        : [];

  const files = process.argv.slice(2).flatMap(collect);
  let failed = 0;
  for (const file of files.sort()) {
    const issues = lintSnippets(extractSnippets(readFileSync(file, "utf8")));
    const status = issues.length ? "✗" : "✓";
    if (issues.length) failed += 1;
    console.log(`${status} ${file}`);
    for (const issue of issues) console.log(`     ${issue}`);
  }
  console.log(`\nsnippet-lint: ${files.length - failed}/${files.length} 个文件通过`);
  if (failed) process.exit(1);
}
