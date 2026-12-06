/**
 * 课程代码块校验（被 tests/unit/lesson-snippets.test.ts 导入）
 *
 * AGENTS.md 要求「所有代码必须本地运行通过」，但此前没有任何机制守护：
 * 课程里存在引用未定义类型、无法独立编译的示例。这里把约定变成检查——
 * 每个代码块视为一个独立文件：
 *   - ts / typescript 代码块：先用 typescript 编译器 API 做 strict 类型检查，
 *     再转译成 JS 交给 node 执行
 *   - python 代码块：交给 python3 执行
 *
 * 三条书写约定：
 *   - 故意写错的单行，在上一行加 `// @ts-expect-error`：错误被压住，
 *     而一旦该行不再报错，这条注释自己会报错，示例不会过期。
 *     含这类注释的代码块不做执行检查——错误行在运行时是否出错，与示例要讲的内容无关
 *   - 整块都是错的示例（「找错误」练习），在围栏信息串里加 `expect-error`：
 *   ```typescript expect-error
 *     检查器要求这类代码块**必须**报错，防止练习题其实没有错误；这类代码块不执行
 *   - 用来演示运行时错误的代码块，在围栏信息串里加 `expect-throw`：
 *   ```typescript expect-throw
 *     检查器要求这类代码块**必须**抛出未捕获的错误，防止注释里写着
 *     「运行时抛出 TypeError」、代码却正常结束
 *
 * CodeCompare 组件的 py / ts 属性同样视为代码块。
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ts from "typescript";

const execFileAsync = promisify(execFile);

const pythonBinary = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");
const RUN_TIMEOUT_MS = 8000;
const RUN_CONCURRENCY = 8;

/**
 * @typedef {Object} Snippet
 * @property {"ts" | "python"} lang
 * @property {string} code
 * @property {number} line 围栏起始行（1 起）
 * @property {boolean} expectError
 * @property {boolean} expectThrow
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
      expectThrow: /\bexpect-throw\b/.test(meta),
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
        expectThrow: false,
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
 * 把 TypeScript 代码块转译成 JS。
 * 参数属性等语法需要真正转换，不能只靠类型擦除。
 * @param {string} code
 * @returns {{ output: string } | { error: string }}
 */
function transpileSnippet(code) {
  const { outputText, diagnostics } = ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    reportDiagnostics: true,
  });
  if (diagnostics?.length) {
    return { error: ts.flattenDiagnosticMessageText(diagnostics[0].messageText, " ") };
  }
  return { output: outputText };
}

/**
 * 执行一个代码块。TypeScript 传入的是转译后的 JS。
 * @param {"ts" | "python"} lang
 * @param {string} code
 * @returns {Promise<string | null>} null 表示正常结束，否则返回错误摘要
 */
async function runSnippet(lang, code) {
  const command =
    lang === "python"
      ? { file: pythonBinary, args: ["-X", "utf8", "-I", "-c", code] }
      : { file: process.execPath, args: ["--no-warnings", "--input-type=module", "-e", code] };
  try {
    await execFileAsync(command.file, command.args, { timeout: RUN_TIMEOUT_MS });
    return null;
  } catch (error) {
    if (error.killed) return `运行超时（${RUN_TIMEOUT_MS / 1000} 秒内没有结束）`;
    const lines = String(error.stderr ?? "")
      .trim()
      .split("\n");
    if (lang === "python") return lines.slice(-2).join(" | ");
    // node 的报错前面是源码位置与代码框，只取 "TypeError: ..." 这一行
    const reason = lines.find((line) => /^[A-Za-z]*Error(:| \[)/.test(line));
    return reason ?? lines.slice(-2).join(" | ");
  }
}

/**
 * 并发执行一批任务（同时最多 RUN_CONCURRENCY 个），结果与 items 按下标对齐。
 * @template T
 * @param {T[]} items
 * @param {(item: T, index: number) => Promise<string | null>} task
 * @returns {Promise<(string | null)[]>}
 */
async function mapLimit(items, task) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(RUN_CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await task(items[index], index);
      }
    })
  );
  return results;
}

/**
 * 校验一批代码块，返回问题列表（空数组表示全部通过）。
 * @param {Snippet[]} snippets
 * @returns {Promise<string[]>}
 */
export async function lintSnippets(snippets) {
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

  // 带错误行的代码块不做执行检查：错误行在运行时是否出错，与示例要讲的内容无关
  const runnable = snippets.filter(
    (snippet) => !snippet.expectError && !snippet.code.includes("@ts-expect-error")
  );
  /** @type {({ output: string } | { error: string })[]} */
  const scripts = runnable.map((snippet) =>
    snippet.lang === "ts" ? transpileSnippet(snippet.code) : { output: snippet.code }
  );
  const results = await mapLimit(runnable, async (snippet, position) => {
    const script = scripts[position];
    return "error" in script ? null : runSnippet(snippet.lang, script.output);
  });

  runnable.forEach((snippet, position) => {
    const script = scripts[position];
    if ("error" in script) {
      issues.push(`L${snippet.line}: 代码块无法转译：${script.error}`);
      return;
    }
    const error = results[position];
    if (snippet.expectThrow && error === null) {
      issues.push(
        `L${snippet.line}: 标记了 expect-throw，但代码块正常结束——注释里的「运行时抛出错误」需要属实`
      );
    } else if (!snippet.expectThrow && error !== null) {
      issues.push(`L${snippet.line}: ${error}`);
    }
  });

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
    const issues = await lintSnippets(extractSnippets(readFileSync(file, "utf8")));
    const status = issues.length ? "✗" : "✓";
    if (issues.length) failed += 1;
    console.log(`${status} ${file}`);
    for (const issue of issues) console.log(`     ${issue}`);
  }
  console.log(`\nsnippet-lint: ${files.length - failed}/${files.length} 个文件通过`);
  if (failed) process.exit(1);
}
