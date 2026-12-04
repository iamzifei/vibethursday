/** Keyword markers in value-proposition copy: [[mark]] and ~~strike~~. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseKeywords, plainKeywords } from "../src/lib/keywords.ts";
import { copy as content } from "../src/lib/content.ts";

test("splits marks and strikes out of the text, in order", () => {
  assert.deepEqual(parseKeywords("不~~讲课~~，聊[[AI]]怎么用"), [
    { kind: "text", text: "不" },
    { kind: "strike", text: "讲课" },
    { kind: "text", text: "，聊" },
    { kind: "mark", text: "AI" },
    { kind: "text", text: "怎么用" },
  ]);
});

test("plain text without markers comes back as one part", () => {
  assert.deepEqual(parseKeywords("just words"), [{ kind: "text", text: "just words" }]);
  assert.equal(plainKeywords("[[a]] b ~~c~~"), "a b c");
});

test("no marker is left unbalanced in the home value copy", () => {
  for (const lang of ["zh", "en"] as const) {
    const v = content[lang].value;
    const strings = [v.titleLine, v.inkLine, ...v.items.flatMap((i) => [i.title, i.body])];
    for (const s of strings) {
      const plain = plainKeywords(s);
      assert.ok(!/\[\[|\]\]|~~/.test(plain), `${lang}: stray marker in "${s}"`);
    }
  }
});
