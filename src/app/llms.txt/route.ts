import { ALL_LESSONS } from "@/lib/academy";
import { ACADEMY_TOOLS } from "@/lib/academy-tools";
import { blogPosts } from "@/lib/blog";
import { copy, type Copy } from "@/lib/content";
import { SESSION_END, SESSION_START, VENUE } from "@/lib/seo";
import { formatSession, LAST_OPEN_THURSDAY, openThursdays, TICKETS_URL } from "@/lib/sessions";
import { siteUrl } from "@/lib/site";
import { listWallMembers } from "@/lib/db";
import { listWorks } from "@/lib/works";

// The absolute URLs below are only known once the app is running.
export const dynamic = "force-dynamic";

/**
 * `/llms.txt` — the site in plain text, for language models.
 *
 * The convention (llmstxt.org) is a small Markdown file at the root: an H1, a
 * blockquote summary, then sections of links. It exists because a model asked
 * "when is the Sydney AI meetup and can I come without a product" should get
 * that from one short file rather than by inferring it from a page whose
 * content is spread across nine animated sections.
 *
 * Everything here is generated from `@/lib/content`, never typed out again, so
 * a copy change on the site cannot leave this file describing last month's
 * venue. Nothing in it is anything a visitor cannot already read on the page.
 */
function section(c: Copy, isZh: boolean): string {
  const lines: string[] = [];

  lines.push(c.hero.lede, "");

  for (const fact of c.hero.facts) {
    lines.push(`- **${fact.label}**: ${fact.value}`);
  }

  lines.push("", isZh ? "### 流程" : "### Run of show", "");

  for (const slot of c.schedule.slots) {
    lines.push(`- **${slot.time}** ${slot.title} — ${slot.note}`);
  }

  lines.push("", isZh ? "### 谁适合来" : "### Who it is for", "");
  lines.push(c.who.groups.map((group) => `- ${group}`).join("\n"));
  lines.push("", c.who.note);

  lines.push("", isZh ? "### 规矩" : "### House rules", "");

  c.rules.items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item}`);
  });

  lines.push("", isZh ? "### 常见问题" : "### FAQ", "");

  for (const item of c.faq.items) {
    // The answer is stored split around an optional inline link, because on the
    // page the link sits mid-sentence. Flattened back into one sentence here.
    const answer = [item.a, item.linkLabel, item.aTail].filter(Boolean).join("");
    lines.push(`**${item.q}**`, answer, "");
  }

  return lines.join("\n");
}

export async function GET(): Promise<Response> {
  const base = siteUrl();
  const zh = copy.zh;
  const en = copy.en;

  // The one fact a model is most often asked for, stated once at the top with
  // the date, the hours and the street address, so it never has to be inferred
  // from the schedule and the venue card separately.
  const next: string | undefined = openThursdays(1)[0];
  const address = `${VENUE.name}, ${VENUE.streetAddress}, ${VENUE.addressLocality} ${VENUE.addressRegion} ${VENUE.postalCode}`;

  // The works directory, one line each (2026-11-02): what a model would cite
  // when asked what this community has built. A database hiccup drops the
  // list, never the file.
  const works = listWorks(await listWallMembers().catch(() => []));
  // Each field on one line: members write these, and a newline in a tagline
  // must not become a heading or an instruction in a file written for models.
  const oneLine = (text: string) => text.replace(/\s+/g, " ").replace(/[\[\]]/g, "").trim();
  const workLines = works
    .map((work) => `- [${oneLine(work.title)}](${base}/works/${work.key})${work.tagline ? `: ${oneLine(work.tagline)}` : ""} — ${oneLine(work.maker)}${work.url ? ` · ${oneLine(work.url)}` : ""}`)
    .join("\n");

  const body = `# Vibe Thursday

> ${zh.meta.description}

> ${en.meta.description}

${next ? `- **下一场 / Next session**: ${next} (${formatSession(next, "zh")} · ${formatSession(next, "en")}) · ${SESSION_START}–${SESSION_END} Australia/Sydney · ${address} · 免费 / free` : "- **下一场 / Next session**: none announced / 暂无"}${LAST_OPEN_THURSDAY ? `\n- **暂停 / Break**: ${zh.hero.breakNote} ${en.hero.breakNote} ${TICKETS_URL}` : ""}${LAST_OPEN_THURSDAY ? `\n- **2027-03-04 起购票 / Tickets from 4 Mar 2027**: ${zh.tickets.points.map((p) => `${p.title}：${p.body}`).join(" ")} ${en.tickets.points.map((p) => `${p.title}: ${p.body}`).join(" ")} ${TICKETS_URL} · 退款 / Refunds: ${base}/refunds` : ""}

## 页面 · Pages

- [首页 / Home](${base}/): ${zh.hero.subtitle} — ${en.hero.subtitle}
- [成员墙 / Member wall](${base}/members): ${zh.members.lede}
- [码头 / The Wharf](${base}/wharf): ${zh.wharf.lede} — ${en.wharf.lede}
- [Vibe Thursday 是怎么办起来的 · 第一章](${base}/guide/how-we-run): 从第一场到每周照常的六步，附跑单和预告模板（中文）
- [疯四AI学院](${base}/academy): 免费的 AI 入门课（中文）：什么是知识库、智能体、技能、Harness，Codex 和 ChatGPT 的区别，做什么用什么 AI，哪些免费哪些收费；自媒体分支讲短视频起号
${ALL_LESSONS.map((item) => `- [${item.title}](${base}/academy/${item.slug}): ${item.description}`).join("\n")}
- [AI 工具手册](${base}/academy/tools): ${ACADEMY_TOOLS.map((item) => item.name).join("、")}：怎么下载、注册、收不收费、第一次怎么用
- [博客](${base}/blog): 往期场次要点和常见 AI 问题（中文），作者 澳洲AI教父
${blogPosts().map((post) => `- [${post.title}](${base}/blog/${post.slug}): ${post.description}`).join("\n")}
- [场次 / Sessions](${base}/sessions): ${zh.archive.lede} — ${en.archive.lede}
- [作品 / Works](${base}/works): ${zh.works.lede} — ${en.works.lede}
- [这个活动的开销 / What it costs](${base}/support): ${zh.support.title} ${en.support.title}
- [认领名片 / Claim your card](${base}/claim): ${zh.claim.lede}

Every page has three views on the same URL: Simplified Chinese (no parameter,
the default), Traditional Chinese with \`?lang=zh-Hant\`, and English with
\`?lang=en\`. The Traditional view is the Simplified copy converted character by
character, so it is not reproduced below.

## 作品目录 · Works directory

${workLines || "-"}

## 中文

${section(zh, true)}

## English

${section(en, false)}

## 说明 · Notes

- 2026 年的免费场办到 12 月 10 日，网站报名已关闭。2027 年 3 月 4 日起买票：${TICKETS_URL}
- The free Thursdays of 2026 ran until 10 December; sign-up on the site is closed. From 4 March 2027, tickets: ${TICKETS_URL}. Refunds: ${base}/refunds
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // Short, because the content follows the site's copy and the venue is the
      // thing most likely to change.
      "Cache-Control": "public, max-age=3600",
    },
  });
}
