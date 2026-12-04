import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

/**
 * The fixes from the 2026-12-04 site audit and Search Console inspection.
 * Each one is a line that is easy to lose in a later edit, and losing it
 * brings the reported problem back without any build or type complaining.
 */
const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

test("every Event carries a performer (Search Console warned on / and /sessions/*)", async () => {
  const { eventJsonLd } = await import("../src/lib/seo.ts").catch(() => ({ eventJsonLd: null }));
  // The builder's name may change; the source must still set the field.
  assert.match(read("src/lib/seo.ts"), /performer: organizer\(\)/);
  void eventJsonLd;
});

test("www.vibethursday.com redirects permanently to the bare domain", () => {
  const config = read("next.config.ts");
  assert.match(config, /value: "www\.vibethursday\.com"/);
  assert.match(config, /destination: "https:\/\/vibethursday\.com\/:path\*", permanent: true/);
});

test("filtered member-wall and works views are kept from crawlers, the plain pages are not", () => {
  const robots = read("src/app/robots.ts");
  for (const rule of ["/members?*tag=", "/members?*role=", "/works?*field=", "/works?*stage="]) {
    assert.ok(robots.includes(`"${rule}"`), rule);
  }
  // Only the rule list, not the comments (which quote "/members" on purpose).
  const rules = robots.match(/disallow:\s*\[([\s\S]*?)\]/)?.[1]?.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n") ?? "";
  assert.ok(rules.length > 0, "could not read the disallow list");
  assert.ok(!/"\/members(\$|\?)?"/.test(rules) && !/"\/works(\$|\?)?"/.test(rules), "the unfiltered pages must stay crawlable");
});

test("a member card is indexable only when it shows a work", () => {
  const page = read("src/app/members/[slug]/page.tsx");
  assert.match(page, /const hasWork = listWorks\(\[member\]\)\.length > 0;/);
  assert.match(page, /robots: \{ index: hasWork, follow: true \}/);
});

test("llms.txt states the ticketed Thursdays and links the refund policy", () => {
  const route = read("src/app/llms.txt/route.ts");
  assert.match(route, /Tickets from 18 Feb 2027/);
  assert.match(route, /\/refunds/);
});
