# PyToTS

**会 Python？用你写过的代码学 TypeScript。** 同一段逻辑，两种写法。先看类型检查能帮你发现什么，再用熟悉的算法试一遍。

[在线学习](https://muyuq.github.io/PyToTS_WEB/) · [对照手册](https://muyuq.github.io/PyToTS_WEB/handbook/) · [English](./README_EN.md)

[![函数需要 name，调用却只传了 age。首页并排展示 Python 和 TypeScript 的写法。](./docs/screenshots/home.webp)](./docs/screenshots/home.webp)

上例只传了 `age`。Python 执行到 `user["name"]` 时才抛出 `KeyError`；TypeScript 检查调用时就会指出，对象字面量里多了未声明的 `age`。

[22 节对照课](https://muyuq.github.io/PyToTS_WEB/paths/) → [36 道算法题](https://muyuq.github.io/PyToTS_WEB/algorithms/) → [104 道测验题与解析](https://muyuq.github.io/PyToTS_WEB/practice/quiz/)

## 试一题：两数之和

给定 `[2, 7, 11, 15]`，目标是 `9`。Python 用 `dict` 记下每个数的位置，换成 TypeScript 的 `Map`，读到第二个数时该查什么？

<details>
<summary>展开看两种写法，核对答案</summary>

[![先记住 2 的下标是 0，读到 7 时查询 9 减 7，找到下标 0，返回两个下标 0 和 1。](./docs/screenshots/two-sum.svg)](./docs/screenshots/two-sum.svg)

查 `9 - 7 = 2`。先查再存，才能保证同一个位置不会用两次。[看完整解法和复杂度分析](https://muyuq.github.io/PyToTS_WEB/algorithms/two-sum/)

</details>

<details>
<summary>手机上看题、读解析、回顾进度</summary>

<p align="center">
  <a href="./docs/screenshots/problem.webp"><img src="./docs/screenshots/problem.webp" width="240" alt="题库：两数之和的输入和期望下标"></a>
  <a href="./docs/screenshots/quiz.webp"><img src="./docs/screenshots/quiz.webp" width="240" alt="测验：预测数组长度，查看答案解析"></a>
  <a href="./docs/screenshots/progress.webp"><img src="./docs/screenshots/progress.webp" width="240" alt="我的：查看课程、算法和测验进度"></a>
</p>

截图来自本地构建的中文站，手机布局由浏览器模拟。成绩仅来自一次演示。

</details>

无需注册。进度和收藏只存在当前浏览器，换设备前请到「[我的](https://muyuq.github.io/PyToTS_WEB/bookmarks/)」导出[学习记录](./docs/guide.md#progress-zh)。

[本地运行](./docs/guide.md#local-zh) · [贡献指南](./CONTRIBUTING.md) · [部署](./docs/DEPLOYMENT.md) · [排错](./docs/TROUBLESHOOTING.md) · [MIT](./LICENSE)
