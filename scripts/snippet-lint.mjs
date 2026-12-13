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
 *   - 整块是一个测试文件的，在围栏信息串里写 `vitest` 或 `pytest`：
 *   ```typescript vitest
 *     检查器把代码块写成测试文件，交给测试框架运行，要求全部测试通过——
 *     只定义测试函数不等于测试通过。后缀 `-fail`（`vitest-fail`）表示演示失败输出的
 *     示例，要求**至少有一个**测试失败
 *     vitest 用的是项目自带的版本；pytest 只有在 python3 环境里装了才会真正运行
 *     （CI 不装），没装时退回普通执行，只检查语法
 *
 * CodeCompare 组件的 py / ts 属性同样视为代码块。
 */
import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import ts from "typescript";

const execFileAsync = promisify(execFile);

const pythonBinary = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");
const RUN_TIMEOUT_MS = 8000;
const RUN_CONCURRENCY = 8;
/** 测试框架要启动子进程，单独给一个更宽的超时 */
const TEST_TIMEOUT_MS = 60_000;

/** 项目自带的 vitest 的命令行入口（不用 npx，避免临时拉包）；没装返回 null */
let vitestCliCache;
function vitestCli() {
  if (vitestCliCache === undefined) {
    try {
      vitestCliCache = join(
        join(createRequire(import.meta.url).resolve("vitest/package.json"), ".."),
        "vitest.mjs"
      );
    } catch {
      vitestCliCache = null;
    }
  }
  return vitestCliCache;
}

/**
 * @typedef {Object} Snippet
 * @property {"ts" | "python"} lang
 * @property {string} code
 * @property {number} line 围栏起始行（1 起）
 * @property {boolean} expectError
 * @property {boolean} expectThrow
 * @property {null | "vitest" | "pytest"} testRunner 围栏信息串标记了 vitest / pytest：整块是一个测试文件
 * @property {boolean} expectFail 标记了 `-fail`：演示失败输出的示例，必须有测试失败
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
    const test = /\b(vitest|pytest)(-fail)?\b/.exec(meta);
    snippets.push({
      lang: kind,
      code: match[3],
      line: lineAt(match.index),
      expectError: /\bexpect-error\b/.test(meta),
      expectThrow: /\bexpect-throw\b/.test(meta),
      testRunner: test ? /** @type {"vitest" | "pytest"} */ (test[1]) : null,
      expectFail: Boolean(test?.[2]),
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
        testRunner: null,
        expectFail: false,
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
  // 虚拟文件放在项目目录下：代码块里 `import ... from "vitest"` 这类裸模块名
  // 要从文件所在位置逐级向上找 node_modules，放在别处会解析不到
  const names = modules.map((_, index) =>
    join(process.cwd(), ".snippet-lint-virtual", `${index}.ts`)
  );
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

/** 取报错文本的第一行（AssertionError: expected 2 to be 3 // Object.is equality） */
function firstLine(text) {
  return (
    String(text ?? "")
      .split("\n")
      .find((line) => line.trim()) ?? ""
  );
}

/**
 * 把一批测试代码块各自写成文件，用项目自带的 vitest 跑一遍。
 * 临时目录放在项目目录内，`from "vitest"` 才能解析到依赖；跑完即删。
 * @param {string[]} codes
 * @returns {Promise<({ status: "passed" | "failed", detail: string, tests: number, failed: number } | { status: "missing", detail: string })[]>}
 */
async function runVitestTests(codes) {
  const missing = codes.map(() => ({ status: "missing", detail: "项目里没有安装 vitest" }));
  const cli = vitestCli();
  if (!cli || codes.length === 0) return missing;
  const dir = mkdtempSync(join(process.cwd(), ".snippet-lint-"));
  const report = join(dir, "report.json");
  const files = codes.map((_, index) => join(dir, `snippet-${index}.test.ts`));
  try {
    codes.forEach((code, index) => writeFileSync(files[index], code));
    try {
      await execFileAsync(
        process.execPath,
        [cli, "run", "--root", dir, "--reporter=json", `--outputFile=${report}`],
        { timeout: TEST_TIMEOUT_MS, cwd: dir }
      );
    } catch {
      // 有测试失败时 vitest 以非零状态码退出，结论以报告文件为准
    }
    let results;
    try {
      results = JSON.parse(readFileSync(report, "utf8"));
    } catch {
      return files.map(() => ({ status: "missing", detail: "vitest 没有生成测试报告" }));
    }
    const byFile = new Map(results.testResults.map((result) => [result.name, result]));
    return files.map((file) => {
      const result = byFile.get(realpathSync(file));
      if (!result) return { status: "missing", detail: "vitest 没有运行这个测试文件" };
      const failed = result.assertionResults.filter((test) => test.status === "failed");
      const detail = failed.length
        ? failed
            .slice(0, 3)
            .map((test) => `${test.fullName}：${firstLine(test.failureMessages[0])}`)
            .join(" || ")
        : firstLine(result.message);
      return {
        status: result.status,
        detail,
        tests: result.assertionResults.length,
        failed: failed.length,
      };
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

let pytestVersionCache;

/**
 * python3 环境里 pytest 的版本；没装返回 null（探测一次后缓存）。
 * @returns {string | null}
 */
function pytestVersion() {
  if (pytestVersionCache === undefined) {
    try {
      pytestVersionCache = execFileSync(
        pythonBinary,
        ["-c", "import pytest; print(pytest.__version__)"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: RUN_TIMEOUT_MS }
      ).trim();
    } catch {
      pytestVersionCache = null;
    }
  }
  return pytestVersionCache;
}

/**
 * 把一个测试代码块写成文件，交给 pytest 运行。
 * @param {string} code
 * @returns {Promise<{ failed: number, ran: number, error: string }>} error 非空表示没能正常运行
 */
async function runPytestTest(code) {
  const dir = mkdtempSync(join(tmpdir(), "pytots-pytest-"));
  const file = join(dir, "test_snippet.py");
  try {
    writeFileSync(file, code);
    const { stdout } = await execFileAsync(
      pythonBinary,
      ["-X", "utf8", "-m", "pytest", "-q", "-p", "no:cacheprovider", file],
      { timeout: TEST_TIMEOUT_MS }
    );
    return { failed: 0, ran: countPassed(stdout), error: "" };
  } catch (error) {
    const output = `${error.stdout ?? ""}${error.stderr ?? ""}`;
    // 退出码 1 = 有测试失败；5 = 一个测试都没收集到；其余是收集阶段或内部错误
    if (error.code === 1 || error.code === 5) {
      const failed = Number(/(\d+) failed/.exec(output)?.[1] ?? 0);
      return { failed, ran: countPassed(output) + failed, error: "" };
    }
    return {
      failed: 0,
      ran: 0,
      error: error.killed
        ? `运行超时（${TEST_TIMEOUT_MS / 1000} 秒内没有结束）`
        : output.trim().split("\n").slice(-2).join(" | "),
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** 从 pytest 的汇总行里读出通过的测试数（"3 passed, 1 failed in 0.01s"） */
function countPassed(output) {
  return Number(/(\d+) passed/.exec(output)?.[1] ?? 0);
}

/** pytest 没装时的退路：只做语法检查（CI 环境不装 pytest） */
async function checkPythonSyntax(file) {
  try {
    await execFileAsync(pythonBinary, ["-m", "py_compile", file], { timeout: RUN_TIMEOUT_MS });
    return null;
  } catch (error) {
    const lines = String(error.stderr ?? "")
      .trim()
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    // 优先取 "SyntaxError: ..." 这一行，其次取报错位置的源码行
    return lines.find((line) => /^[A-Za-z]*Error\b/.test(line)) ?? lines.slice(-1).join(" | ");
  }
}

/**
 * 校验「整块是测试文件」的代码块：交给对应的测试框架运行。
 * 普通执行检查对这类代码块没有意义（只定义测试函数，不调用测试就等于什么都没跑），
 * 所以它们不进 runSnippet，单独走这里。
 * @param {Snippet[]} snippets 已剔除 expectError 的测试块
 * @returns {Promise<string[]>}
 */
async function lintTestSnippets(snippets) {
  const issues = [];
  /** @type {Snippet[]} */
  const vitestSnippets = [];
  /** @type {Snippet[]} */
  const pytestSnippets = [];

  for (const snippet of snippets) {
    if ((snippet.testRunner === "vitest") !== (snippet.lang === "ts")) {
      issues.push(
        `L${snippet.line}: 标记了 ${snippet.testRunner}，但代码块是 ${snippet.lang === "ts" ? "TypeScript" : "Python"}——vitest 用于 TypeScript，pytest 用于 Python`
      );
      continue;
    }
    (snippet.testRunner === "vitest" ? vitestSnippets : pytestSnippets).push(snippet);
  }

  if (vitestSnippets.length > 0) {
    const results = await runVitestTests(vitestSnippets.map((snippet) => snippet.code));
    vitestSnippets.forEach((snippet, index) => {
      const result = results[index];
      if (result.status === "missing") {
        issues.push(`L${snippet.line}: ${result.detail}`);
        return;
      }
      if (snippet.expectFail) {
        if (result.status === "failed" && result.failed === 0 && result.tests === 0) {
          issues.push(
            `L${snippet.line}: 标记了 vitest-fail，但代码块里没有测试——只定义测试函数不等于演示失败`
          );
        } else if (result.status === "failed" && result.failed === 0) {
          // 文件根本没跑起来（导入失败、语法错误），不是「演示失败」而是没法运行
          issues.push(`L${snippet.line}: 测试文件没有运行起来：${result.detail}`);
        } else if (result.failed === 0) {
          issues.push(
            `L${snippet.line}: 标记了 vitest-fail，但测试全部通过——演示失败输出的示例需要真的有测试失败`
          );
        }
        return;
      }
      if (result.failed > 0) {
        issues.push(`L${snippet.line}: ${result.detail}`);
      } else if (result.status === "failed" && result.tests === 0) {
        issues.push(
          `L${snippet.line}: 标记了 vitest，但代码块里没有运行任何测试——只定义测试函数不等于测试通过`
        );
      } else if (result.status === "failed") {
        issues.push(`L${snippet.line}: 测试文件没有运行起来：${result.detail}`);
      } else if (result.tests === 0) {
        issues.push(
          `L${snippet.line}: 标记了 vitest，但代码块里没有测试——只定义测试函数不等于测试通过`
        );
      }
    });
  }

  const hasPytest = pytestVersion() !== null;
  for (const snippet of pytestSnippets) {
    if (!hasPytest) {
      // 没有 pytest 就没有测试框架，只检查语法（CI 环境就是这样）
      const dir = mkdtempSync(join(tmpdir(), "pytots-syntax-"));
      const file = join(dir, "snippet.py");
      try {
        writeFileSync(file, snippet.code);
        const syntaxError = await checkPythonSyntax(file);
        if (syntaxError) issues.push(`L${snippet.line}: ${syntaxError}`);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
      continue;
    }
    const { failed, ran, error } = await runPytestTest(snippet.code);
    if (error) {
      issues.push(`L${snippet.line}: ${error}`);
    } else if (snippet.expectFail) {
      if (failed === 0) {
        issues.push(
          `L${snippet.line}: 标记了 pytest-fail，但测试全部通过——演示失败输出的示例需要真的有测试失败`
        );
      }
    } else if (ran === 0) {
      issues.push(
        `L${snippet.line}: 标记了 pytest，但代码块里没有测试——只定义测试函数不等于测试通过`
      );
    } else if (failed > 0) {
      issues.push(`L${snippet.line}: ${failed}/${ran} 个测试失败`);
    }
  }

  return issues;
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
  // 测试代码块（vitest / pytest）也不进这里：只定义测试函数、不运行测试，等于什么都没跑
  const runnable = snippets.filter(
    (snippet) =>
      !snippet.expectError && !snippet.testRunner && !snippet.code.includes("@ts-expect-error")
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

  // 测试代码块（vitest / pytest）单独走测试框架：只定义测试函数、不运行测试，等于什么都没跑。
  // 整块标了 expect-error 的练习题不跑测试——错误行本来就是故意写错的
  issues.push(
    ...(await lintTestSnippets(
      snippets.filter((snippet) => snippet.testRunner && !snippet.expectError)
    ))
  );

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
