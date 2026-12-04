import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

/**
 * 2026-12-04: 10 December is the last free Thursday and the ticketed sessions
 * from 18 February may be at another venue. Blog posts and shared copy must
 * not promise "free every Thursday in Chatswood" or send readers to the paused
 * Tuesday sessions, because those pages stay up long after the dates change.
 */
const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

test("blog posts no longer promise a free weekly meetup or link to Tuesday", () => {
  const posts = read("src/lib/blog-posts.ts");
  assert.doesNotMatch(posts, /每周四[^。]{0,30}免费/);
  assert.doesNotMatch(posts, /Build Tuesday|\(\/tuesday\)/);
  assert.doesNotMatch(posts, /\(\/#signup\)/);
});

test("the blog sign-up card switches to tickets and hides the paused Tuesday", () => {
  const page = read("src/app/blog/[slug]/page.tsx");
  assert.match(page, /href="\/#tickets"/);
  assert.match(page, /!TUESDAY_PAUSED && <Link[^>]*href="\/tuesday"/);
  assert.match(page, /export const revalidate = \d+/);
});

test("the footer names neither one venue nor 'free'", async () => {
  const { getCopy } = await import("../src/lib/content.ts");
  for (const lang of ["zh", "en"] as const) {
    const location = getCopy(lang).footer.location;
    assert.doesNotMatch(location, /免费|free|Avenue|Chatswood/i, `${lang}: ${location}`);
  }
});
