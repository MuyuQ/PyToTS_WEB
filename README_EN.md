# PyToTS

**Learn TypeScript through the Python you already know.** Compare two versions of the same code, see what the type checker catches, then try a familiar algorithm. Lessons and quizzes are in Simplified Chinese.

[Open the course](https://muyuq.github.io/PyToTS_WEB/) · [25-minute fast track](https://muyuq.github.io/PyToTS_WEB/paths/fast-track/) · [Reference](https://muyuq.github.io/PyToTS_WEB/handbook/) · [简体中文](./README.md)

[![The same call in Python and TypeScript: the function needs name, but the caller supplies only age.](./docs/screenshots/home.webp)](./docs/screenshots/home.webp)

Python raises a `KeyError` when it reaches `user["name"]`. TypeScript flags the call before it runs: the object literal includes an unexpected `age` property.

[Explore 24 lessons](https://muyuq.github.io/PyToTS_WEB/paths/) → [Try 36 algorithms](https://muyuq.github.io/PyToTS_WEB/algorithms/) → [Review 163 questions in 23 quizzes](https://muyuq.github.io/PyToTS_WEB/practice/quiz/)

## Try one: Two Sum

Given `[2, 7, 11, 15]` and a target of `9`, a Python `dict` stores each number’s index. If you use a TypeScript `Map` instead, which key do you look up when you reach the second number?

<details>
<summary>Compare both versions and check your answer</summary>

[![Store 2 at index 0. At 7, look up 9 minus 7, find index 0, and return indices 0 and 1.](./docs/screenshots/two-sum.svg)](./docs/screenshots/two-sum.svg)

Look up `9 - 7 = 2`. Check before inserting so you never use the same position twice. [See the full solution and complexity analysis](https://muyuq.github.io/PyToTS_WEB/algorithms/two-sum/)

</details>

<details>
<summary>On mobile: solve a problem, read the feedback, review progress</summary>

<p align="center">
  <a href="./docs/screenshots/problem.webp"><img src="./docs/screenshots/problem.webp" width="240" alt="Two Sum: input and expected indices"></a>
  <a href="./docs/screenshots/quiz.webp"><img src="./docs/screenshots/quiz.webp" width="240" alt="Predict the array length, then read the explanation"></a>
  <a href="./docs/screenshots/progress.webp"><img src="./docs/screenshots/progress.webp" width="240" alt="Review lessons, algorithms and quiz attempts"></a>
</p>

Screenshots show a local build with a simulated mobile viewport. Scores are from a single demo session.

</details>

No account required. Progress and bookmarks stay in this browser. Before switching devices, [export your records](./docs/guide.md#progress-en) from [我的](https://muyuq.github.io/PyToTS_WEB/bookmarks/).

[Run locally](./docs/guide.md#local-en) · [Contribute](./CONTRIBUTING.md) · [Deployment](./docs/DEPLOYMENT.md) · [Troubleshooting](./docs/TROUBLESHOOTING.md) · [MIT](./LICENSE)
