import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allLessonRoutes } from "../../src/lib/curriculum";
import { studyMaps } from "../../src/data/study-maps";

const content = join(process.cwd(), "src/content/docs");
const lessons = allLessonRoutes().map((route) => route.slice(1, -1));

function pages(directory: string) {
  return readdirSync(join(content, directory))
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .map((file) => directory + "/" + file.slice(0, -4));
}

describe("学习导图与课堂练习", () => {
  it("每个教学页有独立的导图，没有悬空条目", () => {
    const expected = [
      ...lessons,
      "paths/preparation",
      "paths/fast-track",
      ...pages("algorithms"),
      ...pages("handbook"),
    ];
    expect(Object.keys(studyMaps).sort()).toEqual(expected.sort());
    const takeaways = new Set<string>();
    for (const slug of expected) {
      const map = studyMaps[slug];
      expect(map?.focus, slug).toBeTruthy();
      expect(new Set(map?.branches.map(([label]) => label)).size, slug).toBe(3);
      expect(
        map?.branches.every(([, body]) => body.trim().length > 0),
        slug
      ).toBe(true);
      expect(map?.takeaway, slug).toBeTruthy();
      if (map) takeaways.add(map.takeaway);
    }
    expect(takeaways.size).toBe(expected.length);
  });

  it("正课与准备导言都有实验、折叠解析和变式", () => {
    for (const slug of [...lessons, "paths/preparation/index"]) {
      const mdx = readFileSync(join(content, slug + ".mdx"), "utf8");
      const blocks = mdx.split(/^## 迁移实验\s*$/m);
      expect(blocks, slug).toHaveLength(2);
      const lab = blocks[1].split(/^## /m)[0];
      expect(lab, slug).toMatch(
        /<details>\s*<summary>核对结果和理由<\/summary>[\s\S]*换个条件：[\s\S]*<\/details>/
      );
    }
  });

  it("速成是独立练习，不挤占正式课程进度", () => {
    const page = readFileSync(join(content, "paths/fast-track.mdx"), "utf8");
    expect(page).toMatch(/^kind: page$/m);
    expect(lessons).not.toContain("paths/fast-track");
    expect(page.match(/<CodeCompare/g)).toHaveLength(3);
  });
});
