# PyToTS · 学习记录与本地运行 / Progress and local setup

[项目首页](../README.md) · [English overview](../README_EN.md) · [English guide](#progress-en)

<a id="progress-zh"></a>

## 换设备前备份

这是一个静态学习站，无需账号或后端服务。滚动到课程或题解末尾就会标记完成，测验成绩另计。重复做同一组测验会增加作答次数，不增加组数。「我的」按每组最近一次成绩计算平均正确率，作答记录展示最近 50 次。

进度、收藏、测验成绩和上次学习位置只存在当前浏览器的 `localStorage` 中，不会上传或跨设备同步。线上站点、`localhost` 和 `127.0.0.1` 的记录各自独立，换端口也会看到不同的记录。进度突然变成零时，先回原浏览器和原地址查看，不要清除站点数据。

1. 在原浏览器打开「我的 → 备份与恢复」，点「导出进度」。确认下载了 `pytots-progress-日期.json`，妥善保存。
2. 在新浏览器的同一页面点「导入进度」。已有收藏和有效历史会合并，同一课和同一组测验以较新的结果为准；不会替换新浏览器已有的继续学习位置。
3. 核对课程数、累计作答和收藏。旧版若只保存各组最近一次成绩，不能恢复更早的作答。主动练习的「我答对了」单独保存，导入、导出或清除进度都不影响它。但清除整个站点数据会删除进度和自检记录。

如果文件名含 `unreadable`，那是无法识别的本地记录原文，不是可以直接恢复的备份。先保留它，参照[进度和构建排查](./TROUBLESHOOTING.md)，不要急着清除站点数据。

<a id="local-zh"></a>

## 本地运行

### 环境要求

- 建议用 Node.js **22.23.4 或更新的 22.x**，与 CI 保持同一大版本。[package.json](../package.json) 声明 `^22.22.3 || ^24.16.0 || >=26.3.0`，但[锁文件](../package-lock.json)中的 Astro 7.4.2 要求至少 22.23.4。不要用 22.22.3 作为最低版本。
- 使用所选 Node.js 随附的 npm，依赖通过仓库中的 `package-lock.json` 锁定。
- 运行课程示例回归测试还需 Python 3.12+。Windows 默认使用 `python`，其他系统使用 `python3`，可通过 `PYTHON` 环境变量指定解释器路径。

### 本地开发

```bash
git clone https://github.com/MuyuQ/PyToTS_WEB.git
cd PyToTS_WEB
npm ci
npm run dev -- --host 127.0.0.1
```

打开 <http://127.0.0.1:4321/PyToTS_WEB/>。站点配置了 `/PyToTS_WEB/` 子路径，本地开发和预览也需包含此前缀。开发端口被占用时会自动递增，以终端输出为准。

### 构建与预览

先停止开发服务器，腾出 4321 端口。前台运行时按 `Ctrl+C`；如果终端提示 `astro dev stop`，就在仓库根目录运行 `npm run dev -- stop`。然后执行：

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

构建会在 `dist/` 中生成页面和 Pagefind 搜索索引，预览不会发布站点。打开上面的本地首页，即使终端只显示主机和端口，也要补上 `/PyToTS_WEB/`。搜索「泛型」来检查索引；开发服务器和直接打开 `dist/index.html` 都不能验证全文搜索。

结束预览时按 `Ctrl+C`。如果预览在后台运行，在仓库根目录执行 `npm run preview -- stop`。

### 提交前检查

`npm run check` 依次运行代码和内容检查、格式、类型、构建、测试覆盖率和站内链接检查。浏览器测试另跑：在已有最新构建的前提下，用 `npx playwright install chromium` 安装 Chromium，再执行 `npm run test:e2e -- --project=chromium`。测试会复用 4321 端口的预览服务，确认没有其他站点占用。

`npm run lighthouse` 不在上述检查内，当前配置会把报告上传至临时公共存储。请勿对敏感内容运行。

[维护清单](./RUNBOOK.md) · [部署与回退](./DEPLOYMENT.md) · [架构决策](./adr/) · [内容规范](../AGENTS.md) · [算法模板](./algorithms-AGENTS.md) · [全部命令](../package.json)

<a id="progress-en"></a>

## Progress and backups

This static site needs no account or backend. Scrolling to the end marks a lesson or problem as complete. Quiz scores are tracked separately. Retaking a quiz adds an attempt, not a group. **我的** averages the latest score from each group and shows the last 50 attempts.

Progress, bookmarks, quiz scores, and the last page you studied stay in this browser’s `localStorage`. They are not uploaded or synced across devices. The live site, `localhost`, and `127.0.0.1` have separate records, as do different ports. If progress drops to zero, return to the original browser profile and address before clearing any data.

Open **我的 → 备份与恢复** and choose **导出进度**. Keep the downloaded `pytots-progress-*.json` private. In the other browser, choose **导入进度**, then compare your completed lessons, quiz attempts, and bookmarks. Import merges history and bookmarks, keeps newer results and leaves an existing resume position in place. Older exports may have only the last score per group.

Practice self-checks (**我答对了**) are separate from progress export, import, and reset. Clearing all site data deletes both records. A `pytots-unreadable-*.json` file preserves unrecognized data and cannot be imported as a backup. Keep it and see [Troubleshooting](./TROUBLESHOOTING.md) before clearing anything.

<a id="local-en"></a>

## Run locally

### Prerequisites

- Use **Node.js 22.23.4 or a later 22.x release** to match the CI major version. [package.json](../package.json) declares `^22.22.3 || ^24.16.0 || >=26.3.0`, but Astro 7.4.2 in the [lockfile](../package-lock.json) requires at least 22.23.4. The declared 22.22.3 minimum is too low.
- The npm version bundled with that Node.js release. Dependencies are locked in `package-lock.json`.
- Python 3.12+ is required for executable content regression tests. Tests use `python` on Windows and `python3` elsewhere; set `PYTHON` to override the interpreter path.

### Local Development

```bash
git clone https://github.com/MuyuQ/PyToTS_WEB.git
cd PyToTS_WEB
npm ci
npm run dev -- --host 127.0.0.1
```

Open <http://127.0.0.1:4321/PyToTS_WEB/>. The `/PyToTS_WEB/` base path applies to local development and previews too. If the development port is occupied, Astro chooses the next available port; use the address printed in the terminal.

### Build and Preview

Stop the development server to free port 4321. Press `Ctrl+C` if it is running in the foreground. If the terminal shows `astro dev stop`, run `npm run dev -- stop` from the repository root instead. Then run:

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

The build writes the site and Pagefind search index to `dist/`. Preview does not publish the site. Open the local URL above, including `/PyToTS_WEB/` even if the terminal only shows a host and port. Search for **泛型** (generics) to check the index. Full-text search will not work on the development server or by opening `dist/index.html` directly.

Press `Ctrl+C` to stop the preview. For a background preview, run `npm run preview -- stop` from the repository root.

### Before submitting changes

`npm run check` runs code and content linting, formatting checks, type checks, a build, coverage tests and link checks. Browser tests run separately against the latest build. Install Chromium with `npx playwright install chromium`, then run `npm run test:e2e -- --project=chromium`. Make sure any preview server already on port 4321 serves this build.

`npm run lighthouse` is separate and uploads reports to temporary public storage. Do not use it for sensitive content.

[Runbook](./RUNBOOK.md) · [Deployment](./DEPLOYMENT.md) · [Architecture](./adr/) · [Content conventions](../AGENTS.md) · [Algorithm template](./algorithms-AGENTS.md) · [All scripts](../package.json)
