/**
 * Guards on 疯四AI学院 (2026-12-13).
 *
 * Lesson and tool slugs are public addresses that get pasted into group chats
 * and course handouts; renaming one breaks every link already sent, so they
 * are pinned here. The rest checks what no reviewer reliably catches by eye:
 * a missing picture, an empty string, a tool chip pointing at a tool that
 * does not exist, and words this public repo and site must never carry.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";

import { ACADEMY_IMAGE_DIR, ACADEMY_PATH, ALL_LESSONS, LESSONS, lessonNumber, neighbours, type AcademyPart } from "../src/lib/academy.ts";
import { MEDIA_LESSONS, MEDIA_PATH } from "../src/lib/academy-media.ts";
import { USE_LESSONS, USE_PATH } from "../src/lib/academy-use.ts";
import { ACADEMY_TOOLS, TOOL_GROUPS } from "../src/lib/academy-tools.ts";
import { NAV_LINKS } from "../src/lib/nav.ts";

const publicFile = (url: string) => path.join(process.cwd(), "public", url);

test("lesson slugs are lesson 00 and the stable ten, in teaching order", () => {
  assert.deepEqual(
    LESSONS.map((item) => item.slug),
    ["start-here", "ai-basics", "knowledge-base", "obsidian", "agent", "skills", "harness", "codex-vs-chatgpt", "which-ai", "tools-map", "free-vs-paid"],
  );
});

test("自媒体 branch slugs are the stable eight, and no slug is used twice", () => {
  assert.deepEqual(
    MEDIA_LESSONS.map((item) => item.slug),
    ["media-canvas", "media-scripts", "media-formats", "media-story", "media-algorithm", "media-metrics", "media-camera", "media-banned-words"],
  );
  const all = ALL_LESSONS.map((item) => item.slug);
  assert.equal(new Set(all).size, all.length);
});

test("用好 AI slugs are the stable ten plus the two hands-on lessons", () => {
  assert.deepEqual(
    USE_LESSONS.map((item) => item.slug),
    ["prompts", "voice-and-photo", "memory", "privacy", "scams", "web-search", "deep-thinking", "ai-search", "api-key", "automation", "aikey-install", "chatcut-desktop"],
  );
});

test("lesson 00 does not renumber the AI basics already printed in handouts", () => {
  assert.equal(lessonNumber("start-here"), "00");
  assert.equal(lessonNumber("ai-basics"), "01");
  assert.equal(lessonNumber("free-vs-paid"), "10");
  assert.equal(lessonNumber("prompts"), "01");
});

test("each series numbers from 01 and walks only inside itself", () => {
  assert.equal(lessonNumber("ai-basics"), "01");
  assert.equal(lessonNumber("media-canvas"), "01");
  assert.equal(neighbours("free-vs-paid").next, undefined);
  assert.equal(neighbours("media-canvas").prev, undefined);
  assert.equal(neighbours("media-banned-words").next, undefined);
});

test("tool slugs are unique and every group has a tool", () => {
  const slugs = ACADEMY_TOOLS.map((item) => item.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const group of TOOL_GROUPS) assert.ok(ACADEMY_TOOLS.some((item) => item.group === group.id), `group ${group.id} is empty`);
});

test("the learning path lists every lesson exactly once", () => {
  const onPath = ACADEMY_PATH.flatMap((stage) => stage.slugs);
  assert.deepEqual([...onPath].sort(), LESSONS.map((item) => item.slug).sort());
  const onUse = USE_PATH.flatMap((stage) => stage.slugs);
  assert.deepEqual([...onUse].sort(), USE_LESSONS.map((item) => item.slug).sort());
  const onMedia = MEDIA_PATH.flatMap((stage) => stage.slugs);
  assert.deepEqual([...onMedia].sort(), MEDIA_LESSONS.map((item) => item.slug).sort());
});

test("every lesson has its cover and share image, and every figure exists", () => {
  for (const item of ALL_LESSONS) {
    assert.ok(existsSync(publicFile(`${ACADEMY_IMAGE_DIR}/${item.slug}.webp`)), `${item.slug}.webp missing`);
    assert.ok(existsSync(publicFile(`${ACADEMY_IMAGE_DIR}/${item.slug}-og.jpg`)), `${item.slug}-og.jpg missing`);
    for (const part of item.body) {
      if (typeof part === "object" && "figure" in part) assert.ok(existsSync(publicFile(part.figure.src)), `${part.figure.src} missing`);
      if (typeof part === "object" && "shots" in part) for (const shot of part.shots) assert.ok(existsSync(publicFile(shot.img)), `${shot.img} missing`);
    }
  }
  assert.ok(existsSync(publicFile(`${ACADEMY_IMAGE_DIR}/academy.webp`)));
  assert.ok(existsSync(publicFile(`${ACADEMY_IMAGE_DIR}/obsidian-guide.pdf`)), "the Obsidian PDF linked from lesson 3 is missing");
});

test("tool chips and lesson links point at things that exist", () => {
  const tools = new Set(ACADEMY_TOOLS.map((item) => item.slug));
  const lessons = new Set(ALL_LESSONS.map((item) => item.slug));
  for (const item of ALL_LESSONS) {
    for (const part of item.body) {
      if (typeof part === "object" && "tools" in part) for (const slug of part.tools) assert.ok(tools.has(slug), `${item.slug} links to unknown tool ${slug}`);
      if (typeof part === "string") {
        for (const match of part.matchAll(/\]\((\/academy\/[a-z-]+(?:\/[a-z-]+)?)\)/g)) {
          const [, , second, third] = match[1].split("/");
          if (second === "tools" && third) assert.ok(tools.has(third), `${item.slug} links to ${match[1]}`);
          else if (second !== "tools") assert.ok(lessons.has(second), `${item.slug} links to ${match[1]}`);
        }
      }
    }
  }
  for (const item of ACADEMY_TOOLS) if (item.lesson) assert.ok(lessons.has(item.lesson), `${item.slug} names unknown lesson ${item.lesson}`);
});

test("every picture-manual screenshot exists and has a sentence", () => {
  for (const item of ACADEMY_TOOLS) {
    for (const shot of item.guide ?? []) {
      assert.ok(existsSync(publicFile(shot.img)), `${shot.img} missing`);
      assert.ok(shot.text.trim().length > 0, `${item.slug} has a screenshot with no sentence`);
    }
  }
});

test("tool links are https", () => {
  for (const item of ACADEMY_TOOLS) assert.match(item.url, /^https:\/\//, item.slug);
});

/** Every string a reader sees, from one lesson or tool. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

test("no empty strings, and every lesson ends with three things to remember", () => {
  for (const item of ALL_LESSONS) {
    assert.equal(item.recap.length, 3);
    for (const value of strings(item)) assert.ok(value.trim().length > 0, `${item.slug} has an empty string`);
  }
  for (const item of ACADEMY_TOOLS) {
    assert.ok(item.steps.length >= 3, `${item.slug} needs at least three first steps`);
    for (const value of strings(item)) assert.ok(value.trim().length > 0, `${item.slug} has an empty string`);
  }
});

test("★ nothing private or off-limits appears in the academy", () => {
  // The site and this repository are public. Lessons explain ideas; they never
  // carry a course's price, a business's legal name, a title the organiser does
  // not use publicly, or a path from someone's own machine.
  const forbidden = [/Orris/i, /博士生|在读博士|在职博士|詹博士/, /\/Users\//, /詹有才/, /私密/, /学费|课程价格/];
  // 2026-12-13: the 自媒体 branch carries no names or brands from where the
  // material came from (James): no teacher, no studio, no persona watermark.
  forbidden.push(/李同学|李勇为|新动|澳洲AI教父|詹明明/);
  const all = [...ALL_LESSONS, ...ACADEMY_TOOLS].flatMap((item) => strings(item));
  for (const value of all) for (const pattern of forbidden) assert.doesNotMatch(value, pattern);
});

test("parts are one of the known shapes", () => {
  const known = ["tip", "compare", "cards", "flow", "box", "table", "figure", "tools", "shots"];
  for (const item of ALL_LESSONS) {
    for (const part of item.body as AcademyPart[]) {
      if (typeof part === "string") continue;
      assert.ok(Object.keys(part).some((key) => known.includes(key)), `${item.slug} has an unknown part`);
    }
  }
});

test("neighbours walk the lessons in order", () => {
  assert.equal(neighbours("start-here").prev, undefined);
  assert.equal(neighbours("start-here").next?.slug, "ai-basics");
  assert.equal(neighbours("ai-basics").next?.slug, "knowledge-base");
  assert.equal(neighbours("free-vs-paid").next, undefined);
});

test("the academy is in the nav", () => {
  assert.ok(NAV_LINKS.some((link) => link.href === "/academy"));
});
