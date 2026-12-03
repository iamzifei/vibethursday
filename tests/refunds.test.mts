/**
 * /refunds (2026-12-03): the ticket pages link to it, so both languages must
 * say the same things and keep the parts a buyer relies on.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { REFUND_COPY } from "../src/lib/refund-copy.ts";

test("both languages have the same sections and items", () => {
  const shape = (copy: (typeof REFUND_COPY)["zh"]) => copy.sections.map((section) => section.items.length);
  assert.deepEqual(shape(REFUND_COPY.en), shape(REFUND_COPY.zh));
});

test("★ the seven-day window, the full refund and the consumer law line are in both", () => {
  const zh = JSON.stringify(REFUND_COPY.zh);
  const en = JSON.stringify(REFUND_COPY.en);
  for (const part of [/7 天/, /全额退款/, /澳大利亚消费者法/]) assert.match(zh, part);
  for (const part of [/7 days/, /full refund/, /Australian Consumer Law/]) assert.match(en, part);
});
