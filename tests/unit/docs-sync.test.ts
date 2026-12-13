/**
 * 文档里的数字必须与单一数据源一致
 *
 * README、AGENTS.md 与关于页写着课时数、测验组数与题量。这些数字靠手改，
 * 加一课忘改一处就会说谎（上一轮复盘已经发现过一次「200+ 练习题」）。
 * 这里逐项与 curriculum.ts、quizzes.ts 对账；新增课程或题目后按失败提示改文档。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TRACK_ORDER, TRACKS, totalLessonCount, trackLessonCount } from "../../src/lib/curriculum";
import { QUIZZES, quizIds } from "../../src/data/quizzes";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const lessonTotal = totalLessonCount();
const quizGroups = quizIds().length;
const quizQuestions = quizIds().reduce((sum, id) => sum + QUIZZES[id].length, 0);

/** README 课表里的路径名与 curriculum 的短名不同，单独映射 */
const README_TRACK_NAMES: Record<(typeof TRACK_ORDER)[number], string> = {
  preparation: "准备入门",
  foundation: "基础入门",
  migration: "语法迁移",
  advanced: "进阶实战",
};

describe("文档数字与数据源一致", () => {
  const readme = read("README.md");
  const agents = read("AGENTS.md");
  const about = read("src/content/docs/about/index.mdx");

  it(`README 的课程总数为 ${lessonTotal}`, () => {
    expect(readme).toContain(`四条路径，共 ${lessonTotal} 课`);
    expect(readme).toContain(`# 四条学习路径，共 ${lessonTotal} 课`);
  });

  it.each(TRACK_ORDER)("README 课表与结构树里 $track 路径的课时正确", (track) => {
    const count = trackLessonCount(track);
    const row = readme.match(
      new RegExp(`\\| ${README_TRACK_NAMES[track]}\\s*\\|\\s*(\\d+)\\s*\\|`)
    );
    expect(Number(row?.[1]), `README 课表「${README_TRACK_NAMES[track]}」的课时`).toBe(count);
    expect(readme).toContain(`# ${TRACKS[track].label}路径 ${count} 课`);
  });

  it(`README 的测验规模为 ${quizGroups} 组共 ${quizQuestions} 题`, () => {
    expect(readme).toContain(`${quizGroups} 组共 ${quizQuestions} 题`);
    expect(readme).toContain(`测验题库（${quizQuestions} 题）`);
  });

  it.each(TRACK_ORDER)("AGENTS.md 里 $track 路径的课时正确", (track) => {
    expect(agents).toContain(`# ${TRACKS[track].label} ${trackLessonCount(track)} 课`);
  });

  it(`关于页的课程总数为 ${lessonTotal}`, () => {
    expect(about).toContain(`四条路径共 ${lessonTotal} 节课`);
  });
});
