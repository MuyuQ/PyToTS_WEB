# 构建与发布

先在本地验证一份静态产物。`npm run build` 写入 `dist/`，`npm run preview` 只提供本地预览；两条命令都不会发布站点。

## 在仓库根目录验证

按 [package.json](../package.json) 选择 Node.js：`^22.22.3 || ^24.16.0 || >=26.3.0`。两条 Actions 流水线都指定 22.x，本地可选满足范围的相同大版本。完整检查会调用 Python 3.12+ 运行课程示例；默认命令在 Windows 是 `python`，其他平台是 `python3`，也可设置 `PYTHON` 为解释器路径。

```bash
npm ci
npm run check
npm run preview -- --host 127.0.0.1 --port 4321
```

`check` 包含构建、测试、覆盖率和产物内链检查。到终端给出的地址打开 [本地首页](http://127.0.0.1:4321/PyToTS_WEB/)，不能省略 `/PyToTS_WEB/`。不要双击 `dist/index.html` 来验证模块加载或搜索。

- 从首页打开一课，再刷新该页，确认没有丢失样式或路径前缀。
- 搜索「泛型」，打开一条结果。在算法页筛选难度并切换 Python / TypeScript。
- 用临时浏览器配置收藏一课、完成一次测验，在「我的」检查成绩与导出。不在真实学习记录上测试清除。

单独验证交互时，先停止占用 4321 的旧进程，或确认其服务的正是本次构建。使用前一步的 `dist/`：

```bash
npx playwright install chromium
npm run test:e2e -- --project=chromium
```

## 哪一步会真正发布

| 事件          | [静态站流水线](../.github/workflows/static.yml)                       | [浏览器流水线](../.github/workflows/e2e.yml) |
| ------------- | --------------------------------------------------------------------- | -------------------------------------------- |
| 拉取请求      | `quality-check` 执行 `npm ci`、`npm run check`，不发布                | 单独构建并跑 Chromium                        |
| 推送到 `main` | `deploy` 重新安装并完整检查，通过后上传 `./dist`，部署到 GitHub Pages | 独立执行；失败会保留测试报告 7 天            |

两条流水线相互独立；部署作业不等待浏览器作业。合并前应分别检查结果。仓库须以 GitHub Actions 作为 Pages 来源，并允许 `github-pages` 环境发布。需要正式发布时，按仓库的评审与授权流程进行，不要把推送当作本地预览步骤。

## 发布后如何验收

用本次部署记录中的提交号和页面地址核对[站点首页](https://muyuq.github.io/PyToTS_WEB/)。直接打开 `/PyToTS_WEB/paths/foundation/variables/` 和 `/PyToTS_WEB/bookmarks/`，再查一次搜索结果。不存在的路径应显示「页面不存在」和返回课程、题库、手册的入口。

如果迁移域名或子目录，同时核对 [Astro 配置](../astro.config.mjs) 的 `site`、`base`，以及 [Playwright](../playwright.config.ts)、[链接检查](../scripts/link-check.mjs)、[Lighthouse](../lighthouserc.json) 的预览前缀。域名、协议、端口任一变化都会改变浏览器存储来源，切换前提醒读者自行导出记录。

发现异常先按[维护手册](./RUNBOOK.md)区分构建、发布与数据问题。不要默认撤销最新提交，尤其在多项改动同时合并时。
