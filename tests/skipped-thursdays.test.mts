/**
 * Thursdays that are not held (2026-11-19, widened 2026-12-01): 17 December
 * to 14 January, a summer break. The meetup is back on 21 January 2027. A skipped
 * Thursday must never be offered for signup, and the Thursdays around it
 * still are.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { SKIPPED_THURSDAYS, thursdaysFrom } from "../src/lib/sessions.ts";

// Spec change 2026-12-01: the break is now 17 December to 14 January; back on 21 January 2027.
test("every Thursday from 17 December to 14 January is skipped", () => {
  for (const date of ["2026-12-17", "2026-12-24", "2026-12-31", "2027-01-07", "2027-01-14"]) {
    assert.ok(SKIPPED_THURSDAYS.includes(date), date);
  }
  assert.ok(!SKIPPED_THURSDAYS.includes("2026-12-10"));
  assert.ok(!SKIPPED_THURSDAYS.includes("2027-01-21"));
});

test("★ from mid-December the next Thursdays jump straight to 21 January", () => {
  assert.deepEqual(thursdaysFrom("2026-12-11", 9, 3), ["2027-01-21", "2027-01-28", "2027-02-04"]);
});

test("the Thursday before the break is still offered", () => {
  assert.deepEqual(thursdaysFrom("2026-12-07", 9, 2), ["2026-12-10", "2027-01-21"]);
});

test("an ordinary week is unaffected", () => {
  assert.deepEqual(thursdaysFrom("2026-11-19", 9, 2), ["2026-11-19", "2026-11-26"]);
  assert.deepEqual(thursdaysFrom("2026-11-19", 13, 1), ["2026-11-26"]);
});

// Review 2026-11-19: "the last session" must never be a skipped Thursday.
import { sessionInFocus } from "../src/lib/sessions.ts";
import { sessionForFeedback } from "../src/lib/feedback.ts";

test("★ looking back over the break lands on 10 December, not a skipped week", () => {
  for (const today of ["2026-12-11", "2026-12-25", "2027-01-15"]) {
    assert.equal(sessionInFocus("2027-01-21", today), "2026-12-10", today);
  }
  assert.equal(sessionInFocus("2027-01-21", "2027-01-19"), "2027-01-21");
});

test("★ feedback over the break belongs to 10 December", () => {
  for (const today of ["2026-12-17", "2026-12-24", "2027-01-07", "2027-01-20"]) {
    assert.equal(sessionForFeedback(today), "2026-12-10", today);
  }
  assert.equal(sessionForFeedback("2027-01-21"), "2027-01-21");
});
