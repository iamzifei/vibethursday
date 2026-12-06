/**
 * Thursdays that are not held (2026-11-19, widened 2026-12-01): 17 December
 * to 11 February, a summer break. A skipped
 * Thursday must never be offered for signup, and the Thursdays around it
 * still are.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { SKIPPED_THURSDAYS, thursdaysFrom } from "../src/lib/sessions.ts";

// The first Thursday after the break, worked out rather than written down.
const BACK = thursdaysFrom("2026-12-11", 9, 1)[0];

// Spec change 2026-12-03: the break is now 17 December to 11 February.
// Spec change 2026-12-07: extended to 25 February; back on 4 March.
test("every Thursday from 17 December to 25 February is skipped", () => {
  for (const date of ["2026-12-17", "2026-12-24", "2026-12-31", "2027-01-07", "2027-01-14", "2027-01-21", "2027-01-28", "2027-02-04", "2027-02-11", "2027-02-18", "2027-02-25"]) {
    assert.ok(SKIPPED_THURSDAYS.includes(date), date);
  }
  assert.ok(!SKIPPED_THURSDAYS.includes("2026-12-10"));
});

test("★ from mid-December the next Thursdays jump over the break", () => {
  assert.equal(BACK, "2027-03-04");
});

test("the Thursday before the break is still offered", () => {
  assert.deepEqual(thursdaysFrom("2026-12-07", 9, 2), ["2026-12-10", BACK]);
});

test("an ordinary week is unaffected", () => {
  assert.deepEqual(thursdaysFrom("2026-11-19", 9, 2), ["2026-11-19", "2026-11-26"]);
  assert.deepEqual(thursdaysFrom("2026-11-19", 13, 1), ["2026-11-26"]);
});

// Review 2026-11-19: "the last session" must never be a skipped Thursday.
import { sessionInFocus } from "../src/lib/sessions.ts";
import { sessionForFeedback } from "../src/lib/feedback.ts";

test("★ looking back over the break lands on 10 December, not a skipped week", () => {
  for (const today of ["2026-12-11", "2026-12-25", "2027-02-12"]) {
    assert.equal(sessionInFocus(BACK, today), "2026-12-10", today);
  }
});

test("★ feedback over the break belongs to 10 December", () => {
  for (const today of ["2026-12-17", "2026-12-24", "2027-01-21", "2027-02-11"]) {
    assert.equal(sessionForFeedback(today), "2026-12-10", today);
  }
});

// 2026-12-03: the return date is not announced, so the public site offers nothing after 10 December.
import { LAST_OPEN_THURSDAY, publicThursdays } from "../src/lib/sessions.ts";

test("★ nothing after the last open Thursday is offered to the public", () => {
  assert.equal(LAST_OPEN_THURSDAY, "2026-12-10");
  assert.deepEqual(publicThursdays(thursdaysFrom("2026-12-07", 9, 6)), ["2026-12-10"]);
  assert.deepEqual(publicThursdays(thursdaysFrom("2026-12-11", 9, 6)), []);
  assert.deepEqual(publicThursdays(["2027-03-04"], null), ["2027-03-04"]);
});
