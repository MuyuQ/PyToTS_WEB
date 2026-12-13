# PROJECT KNOWLEDGE BASE

**Generated:** 2026-11-12
**Commit:** 8fa0eda
**Branch:** main

## OVERVIEW

Python to TypeScript 双语学习站点。基于 Astro + Starlight 构建的静态文档网站，包含教程、算法题解和交互测验。

## STRUCTURE

```
./
├── src/
│   ├── components/          # 自定义组件 (QuizContainer, CodeCompare, AlgorithmIndex...)
│   ├── content/docs/        # 文档内容 (MDX)
│   │   ├── algorithms/      # 36 道算法题 (双语实现)
│   │   ├── paths/           # 学习路径
│   │   │   ├── preparation/ # 准备 2 课
│   │   │   ├── foundation/  # 基础 5 课
│   │   │   ├── migration/   # 迁移 8 课
│   │   │   └── advanced/    # 进阶 9 课
│   │   ├── handbook/        # 速查手册
│   │   └── practice/        # 练习测验
│   ├── data/                # 测验题库 (quizzes.ts)
│   ├── lib/                 # 工具库 (课程结构、进度存储、测验状态机)
│   ├── pages/               # 自定义页面
│   └── styles/              # 全局样式
├── tests/
│   ├── unit/                # 单元测试
│   ├── a11y/                # 基于构建产物的可访问性测试
│   └── e2e/                 # Playwright E2E
├── scripts/                 # 构建与检查脚本
└── docs/plans/              # 设计文档
```

## WHERE TO LOOK

| 任务         | 位置                           | 说明                                                        |
| ------------ | ------------------------------ | ----------------------------------------------------------- |
| 新增算法题   | `src/content/docs/algorithms/` | 见 [docs/algorithms-AGENTS.md](./docs/algorithms-AGENTS.md) |
| 修改课程内容 | `src/content/docs/paths/*/`    | 每课独立 MDX                                                |
| 组件开发     | `src/components/`              | Astro 组件                                                  |
| 添加测验题目 | `src/data/quizzes.ts`          | 题库数据源，组 id 见下方「测验题目」                        |
| 样式调整     | `src/styles/` + Starlight 主题 |
| 构建问题     | `astro.config.mjs`             | 站点配置                                                    |

## CONVENTIONS

### 内容文件 (MDX)

- **Frontmatter 必填**: `title`, `kind`, `level`, `topic`, `difficulty`, `prerequisites`, `python_tags`, `ts_tags`, `description`；课程还需 `sidebar.order`（对齐 `src/lib/curriculum.ts` 的教学顺序）
- **标题规范**: 标题中禁止 emoji（由 `npm run lint:content` 强制）；课程章节使用语义化中文标题（为什么重要 / 核心概念 / Python 回顾 / TypeScript 等价写法 / 差异与常见陷阱 / 练习 / 面试追问）
- **算法结构**（9 段加厚模板，详见 [docs/algorithms-AGENTS.md](./docs/algorithms-AGENTS.md)）: `## 问题描述` → `## 暴力解与瓶颈` → `## 思路分析`（含干跑表）→ `## 复杂度分析` → `## 双语实现`（Tabs: Python/TypeScript）→ `## Python 与 TypeScript 差异点评` → `## 常见错误分析` → `## 面试变体` → `## 面试追问`
- **链接规范**: 内容内部链接必须使用相对路径（站点部署在 `/PyToTS_WEB/` 子路径，根相对链接会 404，由 `npm run linkcheck` 在构建产物上强制校验）
- **高亮与提示**: 提示/答案要点使用 `:::note` / `:::tip` aside，不要自定义彩色块
- **双语对照**: 直接相邻且短小（≤20 行、单行 ≤48 字符）的 Python→TypeScript 代码对使用 `CodeCompare` 组件（`import CodeCompare from "../../../../components/CodeCompare.astro"`，注意相对深度；超限由 `npm run lint:content` 强制）；长代码保持上下排列，依赖代码块语言徽标
- **卡片图标**: `Card` 的 `icon` 只能取 Starlight 内置图标名（`puzzle`、`code-branch`、`clock` 等）或 `seti:` 文件图标（`seti:typescript`、`seti:python`）；写错的名字构建不报错，页面上渲染成空白方块（由 `tests/a11y/dist.test.ts` 的空 svg 检查强制）
- **正文干净**: 工具输出的结尾标记（如 `(End of file - total 73 lines)`）不能被抄进文件，会原样渲染到页面上（由 `npm run lint:content` 强制）

### 代码示例

- 双语对照：Python 在上，TypeScript 在下
- 注释使用 `#` (Python) 和 `//` (TypeScript)
- 变量命名保持一致（如都用 `nums` 而不是 `arr`）
- **代码块自洽**: 每个代码块不依赖前一个代码块里的变量，单独就能通过检查。`tests/unit/lesson-snippets.test.ts` 的 `GUARDED_LESSONS` 名单里的课程受强制守护（TS 代码块 strict 类型检查 + 转译后交给 node 执行，Python 代码块实际执行）；新写或重写的课程必须进名单，可先跑 `npm run lint:snippets` 预检
- **三种标记**: 故意写错的单行，在上一行加 `// @ts-expect-error`；整块有错的练习题，围栏信息串加 `expect-error`（` ```typescript expect-error `）；演示运行时错误的代码块，加 `expect-throw`
- **测试代码块**: 整块是一个测试文件时，在围栏信息串写 `vitest`（TS）或 `pytest`（Python），检查器会写成文件交给测试框架运行，要求至少有一个测试且全部通过；演示失败输出的用 `vitest-fail` / `pytest-fail`，要求至少有一个测试失败。这类代码块不走普通执行检查（只定义测试函数等于什么都没跑）。未装 pytest 时退回语法检查
- **输出属实**: 注释里写的输出（`// 3.142 6`）必须与实际运行结果一致；外部数据用真实的值或 `unknown` 演示，不要用 `declare` 造一个运行时并不存在的值再调用它

### 测验题目

- 存储于 `src/data/quizzes.ts` 的 `QUIZZES` 对象（按组 id 组织）；新增测验组还需在 `src/content/docs/practice/quiz/index.mdx` 引用
- 每题：question + 4 options (含 correct flag + explanation)；预测题使用 `questionType: "prediction"`

## ANTI-PATTERNS (THIS PROJECT)

- **禁止**: 使用 `any` 类型（使用 `unknown` 替代）
- **禁止**: 在课程内容中加 `## 标题` 重复 frontmatter title
- **禁止**: 过多使用"你""我"人称（技术文档保持客观）
- **禁止**: AI 式开场白（"作为开发者..."）
- **要求**: `const` 优先于 `let`，除非必须重新赋值

## COMMANDS

```bash
# 开发
npm run dev -- --host 127.0.0.1

# 质量检查 (lint + lint:content + format + typecheck + build + test:coverage + linkcheck)
# 注意 test:coverage 在 build 之后：a11y 测试需要新鲜的 dist 产物
npm run check

# 测试
npm run test            # 单元测试（不含覆盖率）
npm run test:a11y       # 可访问性测试（需要先 build）
npm run test:e2e        # Playwright

# 构建
npm run build       # 静态站点
```

## NOTES

- **端口**: 开发服务器默认端口 4321（Astro 默认值），被占用时自动递增
- **内容检查**: `npm run linkcheck` 验证内部链接
- **搜索索引**: 构建时自动生成 Pagefind 索引
- **CI/CD**: GitHub Actions 自动部署到 GitHub Pages
