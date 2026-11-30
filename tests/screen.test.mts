import { test } from "node:test";
import assert from "node:assert/strict";

test("venue screen: the morning runs in time order and every code goes somewhere on this site", async () => {
  const { SCREEN_SCHEDULE, SCREEN_LINKS } = await import("../src/lib/screen.ts");
  const times = SCREEN_SCHEDULE.map((slot) => slot.time);
  assert.deepEqual([...times].sort(), times);
  assert.equal(times[0], "10:30");
  for (const href of Object.values(SCREEN_LINKS)) assert.match(href, /^\//);
  assert.equal(SCREEN_LINKS.checkin, "/go");
});

test("★ Thursday's screen sells nothing: its second slide sends people to Tuesday (2026-11-02)", async () => {
  const screen = await import("../src/lib/screen.ts");
  assert.equal("SCREEN_CLASS" in screen, false, "the class slide is gone");
  assert.equal(screen.SCREEN_LINKS.tuesday, "/tuesday");
  assert.ok(!(Object.values(screen.SCREEN_LINKS) as string[]).includes("/vip"));
});

// 2026-11-02: the room's pages work on a Build Tuesday as well as a Thursday.
test("★ on a Tuesday the screen shows Tuesday's day and the membership, not Thursday's morning", async () => {
  const { screenFor, SCREEN_LINKS } = await import("../src/lib/screen.ts");
  const thursday = screenFor(false);
  const tuesday = screenFor(true);
  assert.match(thursday.title, /每周四/);
  assert.match(tuesday.title, /周二|Tuesday/);
  assert.deepEqual(tuesday.schedule.map((slot) => slot.time), ["10:30", "10:45", "12:00"]);
  assert.equal(tuesday.second?.href, SCREEN_LINKS.join, "Tuesday's close is the 共创会员");
  // Spec change 2026-12-01: Build Tuesday paused, so Thursday points nowhere else.
  assert.equal(thursday.second, null, "Thursday has one slide while Tuesday is paused");
  assert.ok(!JSON.stringify(thursday.schedule).includes("点饮品"), "no ordering on the site any more");
});

// Spec change 2026-11-04: Tuesday is mornings only again (10:30–12:30), so its
// check-in link closes at 13:00 like a Thursday's. Was open to 16:00.
test("the check-in link on /go closes at 13:00 on a Tuesday too", async () => {
  const { checkinLinkOpen } = await import("../src/lib/go.ts");
  assert.equal(checkinLinkOpen(true, 13), false, "a Thursday closes at 13:00");
  assert.equal(checkinLinkOpen(true, 12, true), true, "a Tuesday is still open at 12:00");
  assert.equal(checkinLinkOpen(true, 13, true), false);
});

test("the venue screen ends at noon with no lunch slot, like the home page (2026-11-08)", async () => {
  const { SCREEN_SCHEDULE } = await import("../src/lib/screen.ts");
  const last = SCREEN_SCHEDULE[SCREEN_SCHEDULE.length - 1];
  assert.equal(last.time, "12:00");
  assert.ok(!JSON.stringify(SCREEN_SCHEDULE).includes("午饭"), "no lunch on the screen");
});
