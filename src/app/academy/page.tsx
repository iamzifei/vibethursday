import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ACADEMY_CHECKED, ACADEMY_IMAGE_DIR, ACADEMY_PATH, ALL_LESSONS, lesson, lessonNumber } from "@/lib/academy";
import { MEDIA_LESSONS, MEDIA_PATH } from "@/lib/academy-media";
import { USE_LESSONS, USE_PATH } from "@/lib/academy-use";
import { ACADEMY_EN_NOTE, academyAlternates, academyHref, academyInLanguage, academyText } from "@/lib/academy-lang";
import { ACADEMY_TOOLS } from "@/lib/academy-tools";
import { getCopy } from "@/lib/content";
import { resolveLang } from "@/lib/lang";
import { siteUrl } from "@/lib/site";

type PageProps = { searchParams: Promise<{ lang?: string }> };

const HERO_ALT = "咖啡馆里一张长桌，几个人带着电脑一起听讲";

const META = {
  title: "疯四AI学院 · AI 小白入门课、用好 AI 和自媒体起号课",
  description: "Vibe Thursday 疯狂星期四的免费 AI 入门：什么是知识库、Obsidian 怎么用、智能体、技能、Harness、Codex 和 ChatGPT 的区别、做什么用什么 AI、哪些免费哪些收费，附国内国外工具上手教程；自媒体分支讲短视频怎么起号。手机上就能看。",
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const lang = resolveLang((await searchParams).lang);
  const meta = academyText(META, lang);
  const image = { url: `${ACADEMY_IMAGE_DIR}/academy-og.jpg`, width: 1200, height: 630, alt: academyText(HERO_ALT, lang) };
  return {
    title: meta.title,
    description: meta.description,
    alternates: academyAlternates("/academy", lang),
    openGraph: { url: "/academy", siteName: "Vibe Thursday", title: meta.title, description: meta.description, images: [image] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [image.url] },
  };
}

/**
 * 疯四AI学院 (2026-12-13): the index of free lessons on the basic ideas of AI.
 *
 * Laid out as a path rather than a list, because the lessons build on each
 * other: a reader who opens "skills" before "agent" meets a word they have
 * not been given yet. Each stage names its lessons; the tool handbook sits
 * after the path, for when someone is ready to install something.
 */
export default async function AcademyPage({ searchParams }: PageProps) {
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const href = academyHref(lang);
  const path = academyText(ACADEMY_PATH, lang);
  const mediaPath = academyText(MEDIA_PATH, lang);
  const usePath = academyText(USE_PATH, lang);
  const base = siteUrl();
  const t = academyText(
    {
      eyebrow: "免费 · 手机上就能看",
      ink: "AI 小白，从这里开始",
      ledeA: "从来没碰过 AI 也没关系。每一课都用大白话和图讲清一件事：",
      ledeMark: "什么是知识库、智能体、技能",
      ledeB: "，用什么工具、花不花钱。来上课之前看一遍，大家就站在同一条起跑线上。",
      heroAlt: HERO_ALT,
      name: "疯四AI学院",
      stage: (n: number) => `第 ${n} 站`,
      handbookEyebrow: `工具手册 · ${ACADEMY_TOOLS.length} 个工具`,
      handbookTitle: "每个工具怎么下载、怎么注册、收不收费 →",
      handbookText: "ChatGPT、Claude、豆包、DeepSeek、Codex、即梦、可灵、剪映、ChatCut……国内国外都有，每个都附第一次怎么用。",
      askTitle: "看完想当面问？",
      askText: "每周四的疯狂星期四，现场有人带你上手，也能看到别人是怎么用 AI 做生意的。",
      askCta: "看周四怎么参加",
      blog: "读博客",
      jumpAi: "零号课 + AI 基础 · 10 课",
      jumpUse: `用好 AI · ${USE_LESSONS.length} 课`,
      useEyebrow: "用好 AI",
      useTitle: "AI 爱好者都懂、但没人告诉你的 10 件事",
      useText: "怎么跟它说话、不会打字怎么办、它为什么会忘事、什么不能发、怎么防骗，还有让客户用 AI 找到你。",
      jumpMedia: `自媒体分支 · ${MEDIA_LESSONS.length} 课`,
      jumpTools: "工具手册",
      mediaEyebrow: "自媒体分支",
      mediaTitle: "拍短视频、做账号，从零起号",
      mediaText: "开拍前怎么定位、拍什么、脚本怎么写、平台怎么推、数据怎么看、怎么不怕镜头、哪些词不能说。",
      checked: `内容核对于 ${ACADEMY_CHECKED}。AI 工具变化很快，价格和功能以各家官网为准。`,
    },
    lang,
  );

  const course = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: academyText("疯四AI学院", lang),
    description: academyText(META.description, lang),
    inLanguage: academyInLanguage(lang),
    isAccessibleForFree: true,
    provider: { "@type": "Organization", name: "Vibe Thursday", url: base },
    hasPart: ALL_LESSONS.map((item) => ({ "@type": "LearningResource", name: academyText(item.title, lang), url: `${base}/academy/${item.slug}` })),
  };

  return (
    <div lang={c.htmlLang}>
      <JsonLd data={[course]} />
      <SiteHeader lang={lang} copy={c} path="/academy" />
      <main id="main">
        <div lang={lang === "en" ? "zh-CN" : undefined} style={{ display: "contents" }}>
        <section className="section academy-hero">
          <div className="shell stack-6">
            {lang === "en" && <p className="academy-tip" lang="en">{ACADEMY_EN_NOTE}</p>}
            <span className="eyebrow eyebrow--pi">{t.eyebrow}</span>
            <h1 className="pi-title">
              <span>{t.name}</span>
              <span className="ink-line">{t.ink}</span>
            </h1>
            <p className="body-lg academy-hero__lede">
              {t.ledeA}<span className="mark">{t.ledeMark}</span>{t.ledeB}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
            <img className="academy-hero__img" src={`${ACADEMY_IMAGE_DIR}/academy.webp`} alt={t.heroAlt} width={1536} height={1024} fetchPriority="high" />
            <ul className="academy-chips">
              <li><a href="#ai">{t.jumpAi} ↓</a></li>
              <li><a href="#use">{t.jumpUse} ↓</a></li>
              <li><a href="#media">{t.jumpMedia} ↓</a></li>
              <li><Link href={href("/academy/tools")}>{t.jumpTools} →</Link></li>
            </ul>
          </div>
        </section>

        {path.map((stage, s) => (
          <section key={stage.title} id={s === 0 ? "ai" : undefined} className="section academy-stage">
            <div className="shell stack-4">
              <div className="stack-1">
                <span className="academy-stage__num mono">{t.stage(s + 1)}</span>
                <h2 className="h3">{stage.title}</h2>
                <p className="body-sm">{stage.text}</p>
              </div>
              <ul className="academy-grid">
                {stage.slugs.map((slug) => {
                  const found = lesson(slug);
                  if (!found) return null;
                  const item = academyText(found, lang);
                  return (
                    <li key={slug}>
                      <Link className="academy-tile" href={href(`/academy/${slug}`)}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
                        <img src={`${ACADEMY_IMAGE_DIR}/${slug}.webp`} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
                        <span className="academy-tile__num mono">{lessonNumber(slug)}</span>
                        <strong className="academy-tile__title">{item.short}</strong>
                        <span className="academy-tile__line">{item.oneLiner}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}

        <section id="use" className="section academy-branch">
          <div className="shell stack-3">
            <span className="eyebrow eyebrow--pi">{t.useEyebrow}</span>
            <h2 className="pi-h2"><span>{t.useTitle}</span></h2>
            <p className="body-lg">{t.useText}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
            <img className="academy-hero__img" src={`${ACADEMY_IMAGE_DIR}/use.webp`} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
          </div>
        </section>

        {usePath.map((stage, s) => (
          <section key={stage.title} className="section academy-stage">
            <div className="shell stack-4">
              <div className="stack-1">
                <span className="academy-stage__num mono">{t.stage(s + 1)}</span>
                <h2 className="h3">{stage.title}</h2>
                <p className="body-sm">{stage.text}</p>
              </div>
              <ul className="academy-grid">
                {stage.slugs.map((slug) => {
                  const found = lesson(slug);
                  if (!found) return null;
                  const item = academyText(found, lang);
                  return (
                    <li key={slug}>
                      <Link className="academy-tile" href={href(`/academy/${slug}`)}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
                        <img src={`${ACADEMY_IMAGE_DIR}/${slug}.webp`} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
                        <span className="academy-tile__num mono">{lessonNumber(slug)}</span>
                        <strong className="academy-tile__title">{item.short}</strong>
                        <span className="academy-tile__line">{item.oneLiner}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}

        <section id="media" className="section academy-branch">
          <div className="shell stack-3">
            <span className="eyebrow eyebrow--pi">{t.mediaEyebrow}</span>
            <h2 className="pi-h2"><span>{t.mediaTitle}</span></h2>
            <p className="body-lg">{t.mediaText}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
            <img className="academy-hero__img" src={`${ACADEMY_IMAGE_DIR}/media.webp`} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
          </div>
        </section>

        {mediaPath.map((stage, s) => (
          <section key={stage.title} className="section academy-stage">
            <div className="shell stack-4">
              <div className="stack-1">
                <span className="academy-stage__num mono">{t.stage(s + 1)}</span>
                <h2 className="h3">{stage.title}</h2>
                <p className="body-sm">{stage.text}</p>
              </div>
              <ul className="academy-grid">
                {stage.slugs.map((slug) => {
                  const found = lesson(slug);
                  if (!found) return null;
                  const item = academyText(found, lang);
                  return (
                    <li key={slug}>
                      <Link className="academy-tile" href={href(`/academy/${slug}`)}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
                        <img src={`${ACADEMY_IMAGE_DIR}/${slug}.webp`} alt="" width={1536} height={1024} loading="lazy" decoding="async" />
                        <span className="academy-tile__num mono">{lessonNumber(slug)}</span>
                        <strong className="academy-tile__title">{item.short}</strong>
                        <span className="academy-tile__line">{item.oneLiner}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}

        <section className="section">
          <div className="shell">
            <Link className="card card--accent stack-2 academy-handbook" href={href("/academy/tools")}>
              <span className="eyebrow">{t.handbookEyebrow}</span>
              <strong className="h3">{t.handbookTitle}</strong>
              <span className="body-sm">{t.handbookText}</span>
            </Link>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <div className="card stack-3">
              <strong className="h3">{t.askTitle}</strong>
              <p className="body-sm">{t.askText}</p>
              <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
                <Link className="btn btn--primary" href={href("/#tickets")}>{t.askCta}</Link>
                <Link className="btn btn--secondary" href={href("/blog")}>{t.blog}</Link>
              </div>
              <p className="academy-checked">{t.checked}</p>
            </div>
          </div>
        </section>
      </div>
      </main>
      <SiteFooter lang={lang} copy={c} />
    </div>
  );
}
