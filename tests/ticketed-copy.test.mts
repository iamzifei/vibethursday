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

// 2026-12-04: the photos, posters and scenes were redrawn in place; every <img>
// URL for them carries the image version so returning browsers refetch them.
test("site photos, posters and scenes are requested with the image version", async () => {
  const { img, IMAGE_VERSION } = await import("../src/lib/image-version.ts");
  assert.equal(img("/photos/a-400.jpg"), `/photos/a-400.jpg?v=${IMAGE_VERSION}`);
  for (const file of ["src/components/SessionRow.tsx", "src/components/SceneImage.tsx", "src/app/page.tsx", "src/app/class/page.tsx"]) {
    const src = read(file);
    assert.doesNotMatch(src, /src=\{`\$\{(photo\.src|row\.poster)\}-\d+\.(jpg|avif)`\}/, file);
    assert.match(src, /img\(/, file);
  }
});

// 2026-12-11: 10 December has happened. Public copy may say the 2026 free
// Thursdays ran until then, but must not offer it as an upcoming free session
// or send people to the closed sign-up form.
test("no public copy offers 10 December as an upcoming free session", async () => {
  const { getCopy } = await import("../src/lib/content.ts");
  const stale = /12 月 10 日(这场)?(免费|不要钱|是今年最后一场)|12 月 10 日及之前|到 12 月 10 日，周四免费|10 December is free|Free on 10 December|up to 10 December are free|Free up to 10 December/;
  for (const lang of ["zh", "en"] as const) {
    assert.doesNotMatch(JSON.stringify(getCopy(lang)), stale, `content ${lang}`);
  }
  for (const file of ["src/lib/guide-copy.ts", "src/app/blog/[slug]/page.tsx", "src/lib/blog-posts.ts"]) {
    assert.doesNotMatch(read(file), stale, file);
    assert.doesNotMatch(read(file), /12 月 10 日是 2026 年最后一场免费场/, file);
  }
  const llms = read("src/app/llms.txt/route.ts");
  assert.doesNotMatch(llms, /#signup/);
  // Pages that always render (not only while a free Thursday is open) must
  // not link to the closed sign-up form.
  for (const file of ["src/app/guide/page.tsx", "src/app/guide/how-we-run/page.tsx", "src/app/blog/page.tsx"]) {
    assert.doesNotMatch(read(file), /"\/#signup"/, file);
  }
  // Thursday is no longer free: nothing shown on the Tuesday compare table,
  // the day tabs or the in-room screen may say so.
  for (const lang of ["zh", "en"] as const) {
    const c = getCopy(lang);
    const parts = [c.signup.compare.thursday, c.daySwitch, c.tuesday.compareUnsure];
    assert.ok(parts.every(Boolean), `${lang}: copy paths moved, update this test`);
    const json = JSON.stringify(parts);
    assert.doesNotMatch(json, /免费|\bfree\b/i, `${lang} thursday compare / day switch`);
  }
  assert.doesNotMatch(read("src/lib/screen.ts"), /每周四免费/);
});
