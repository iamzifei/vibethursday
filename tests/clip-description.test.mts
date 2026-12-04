/** Meta descriptions stay inside what a results page shows. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { clipDescription } from "../src/lib/seo.ts";

test("short text is returned as is, whitespace collapsed", () => {
  assert.equal(clipDescription("a  b\nc"), "a b c");
});

test("long Chinese text is cut at the last full stop that fits", () => {
  const text = "第一句。".repeat(30) + "很长的最后一句没有结束";
  const out = clipDescription(text, 50);
  assert.ok(out.length <= 50);
  assert.ok(out.endsWith("。"));
});

test("long text with no sentence end is cut at a word with an ellipsis", () => {
  const out = clipDescription("word ".repeat(60), 40);
  assert.ok(out.length <= 41);
  assert.ok(out.endsWith("…"));
});
