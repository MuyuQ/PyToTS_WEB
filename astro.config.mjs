import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://muyuq.github.io",
  base: "/PyToTS_WEB/",
  vite: {
    plugins: [
      {
        name: "preserve-code-compare-indent",
        enforce: "pre",
        transform(code, id) {
          if (!id.endsWith(".mdx") || !code.includes("<CodeCompare")) return;
          // Satteri 会把 MDX 多行属性中每行开头的空格当成 Markdown 缩进。
          // 只在双语模板的行首转义首个空格。JS 求值后仍是原文，行号也不变。
          const result = code.replace(/^<CodeCompare\b[\s\S]*?^\s*\/>/gm, (block) =>
            block.replace(/\b(?:py|ts)=\{`(?:\\.|[^`\\])*`\}/g, (prop) =>
              prop.replace(/^ /gm, "\\x20")
            )
          );
          if (result !== code) return { code: result, map: null };
        },
      },
    ],
  },
  integrations: [
    starlight({
      title: "PyToTS",
      description:
        "面向 Python 开发者的 TypeScript 学习平台：双语对照课程、36 道算法题解与交互测验。",
      defaultLocale: "root",
      locales: {
        root: {
          label: "简体中文",
          lang: "zh-CN",
        },
      },
      social: [{ label: "GitHub", href: "https://github.com/MuyuQ/PyToTS_WEB", icon: "github" }],
      head: [
        {
          // 必须在渲染前告诉浏览器本站支持明暗两套配色：否则脚本加载前的首帧
          // 只有自定义属性给出的底色，UA 控件（滚动条/表单/画布）会停在亮色；
          // 禁用 JS 时更是没有别的信号可用。Starlight 的 ColorSchemeProvider
          // 会在运行时把 content 改成用户选的 light/dark。
          tag: "meta",
          attrs: { name: "color-scheme", content: "light dark" },
        },
        {
          // 移动端浏览器工具栏/状态栏的配色，跟随 tokens.css 的 --surface-page
          tag: "meta",
          attrs: { name: "theme-color", content: "#0b0e0f" },
        },
        {
          tag: "meta",
          attrs: { property: "og:image", content: "https://muyuq.github.io/PyToTS_WEB/og.png" },
        },
        {
          tag: "meta",
          attrs: { property: "og:image:width", content: "1200" },
        },
        {
          tag: "meta",
          attrs: { property: "og:image:height", content: "630" },
        },
        {
          tag: "meta",
          attrs: { name: "twitter:card", content: "summary_large_image" },
        },
        {
          tag: "link",
          attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" },
        },
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossorigin: "true",
          },
        },
        {
          // Google Fonts 在大陆网络不可靠，阻塞式加载会拖死首屏。
          // 先按 print 媒体加载（不阻塞渲染），加载完再切回 all。
          // 字体只覆盖拉丁字形，中文字形始终由系统字体栈兜底，晚到不白屏。
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap",
            media: "print",
            onload: "this.media='all'",
          },
        },
        {
          // 主题底色提前落地，避免首帧白闪。必须内联（首帧前执行）。
          // DARK/LIGHT 是 tokens.css 的 --surface-page 字面值快照——tokens.css
          // 改底色时这里必须同步（404 页走构建期抽取，没有这个维护点）。
          tag: "script",
          attrs: { "is:inline": true },
          content: `
            (function () {
              var DARK = '#0c0e10';
              var LIGHT = '#f2f3f1';
              function apply() {
                var root = document.documentElement;
                var theme = 'light';
                try {
                  theme = localStorage.getItem('starlight-theme');
                  if (!theme || theme === 'auto') {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                } catch (e) {
                  // localStorage 被禁用（隐私模式/站点数据被拦）：
                  // 退化为跟随系统偏好，不因为读不到存储就整页停在亮色。
                  theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                }
                root.style.backgroundColor = theme === 'dark' ? DARK : LIGHT;
                // 与 Starlight 的 ThemeProvider 保持一致：构建期写死的
                // data-theme 由这里按用户偏好改写，避免两份状态互相打架。
                root.dataset.theme = theme;
              }
              apply();
              document.addEventListener('astro:page-load', apply);
            })();
          `,
        },
      ],
      customCss: [
        "./src/styles/tokens.css",
        "./src/styles/base.css",
        "./src/styles/layout.css",
        "./src/styles/components.css",
        "./src/styles/code.css",
        "./src/styles/tabs-custom.css",
        "./src/styles/home.css",
      ],
      disable404Route: true,
      components: {
        Banner: "./src/components/Banner.astro",
        Pagination: "./src/components/Pagination.astro",
        Header: "./src/components/Header.astro",
        PageTitle: "./src/components/overrides/PageTitle.astro",
        Hero: "./src/components/overrides/Hero.astro",
        Footer: "./src/components/overrides/Footer.astro",
        Search: "./src/components/overrides/Search.astro",
      },
      /* 侧边栏按「用户任务」而不是「内容类型」分组：
         课程（按顺序学）→ 实战（练）→ 参考（查）→ 我的（进度）→ 关于
         每个 autogenerate 组的目录均含 index.mdx，点击组名即进入该组入口页。
         注意：Starlight 0.39 起自动生成组必须包一层带 label 的分组。 */
      sidebar: [
        {
          label: "课程",
          items: [
            { label: "全部路径", link: "/paths/" },
            { label: "25 分钟速成", link: "/paths/fast-track/" },
            {
              label: "准备",
              collapsed: true,
              items: [{ autogenerate: { directory: "paths/preparation" } }],
            },
            {
              label: "基础",
              collapsed: true,
              items: [{ autogenerate: { directory: "paths/foundation" } }],
            },
            {
              label: "迁移",
              collapsed: true,
              items: [{ autogenerate: { directory: "paths/migration" } }],
            },
            {
              label: "进阶",
              collapsed: true,
              items: [{ autogenerate: { directory: "paths/advanced" } }],
            },
          ],
        },
        {
          label: "实战",
          items: [
            {
              label: "算法题库",
              collapsed: true,
              items: [{ autogenerate: { directory: "algorithms" } }],
            },
            { label: "编程测验", link: "/practice/quiz/" },
            { label: "练习与自测", link: "/practice/" },
          ],
        },
        {
          label: "参考",
          items: [
            { label: "对照手册", items: [{ autogenerate: { directory: "handbook" } }] },
            { label: "标签索引", link: "/tags/" },
            { label: "难度索引", link: "/difficulty/" },
          ],
        },
        {
          label: "我的",
          items: [{ label: "进度与收藏", link: "/bookmarks/" }],
        },
        {
          label: "关于",
          items: [{ label: "关于与贡献", link: "/about/" }],
        },
      ],
    }),
  ],
});
