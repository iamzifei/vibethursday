import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AcademyParts } from "@/components/AcademyParts";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ACADEMY_CHECKED, ACADEMY_IMAGE_DIR, ALL_LESSONS, lesson, lessonNumber, neighbours, seriesLength, track } from "@/lib/academy";
import { USE_LESSONS } from "@/lib/academy-use";
import { ACADEMY_EN_NOTE, academyAlternates, academyHref, academyInLanguage, academyText, toolNames } from "@/lib/academy-lang";
import { getCopy } from "@/lib/content";
import { resolveLang } from "@/lib/lang";
import { siteUrl } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export function generateStaticParams() {
  return ALL_LESSONS.map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const found = lesson((await params).slug);
  if (!found) return {};
  const lang = resolveLang((await searchParams).lang);
  const item = academyText(found, lang);
  const path = `/academy/${item.slug}`;
  const image = { url: `${ACADEMY_IMAGE_DIR}/${item.slug}-og.jpg`, width: 1200, height: 630, alt: item.coverAlt };
  return {
    title: `${item.title} · ${academyText("疯四AI学院", lang)}`,
    description: item.description,
    alternates: academyAlternates(path, lang),
    openGraph: { type: "article", url: path, siteName: "Vibe Thursday", title: item.title, description: item.description, images: [image] },
    twitter: { card: "summary_large_image", title: item.title, description: item.description, images: [image.url] },
  };
}

/**
 * One lesson of 疯四AI学院 (2026-12-13).
 *
 * Read top to bottom on a phone: the sentence to remember first, then the
 * picture, then the lesson, then the three things to keep, then the next
 * lesson. Nothing here needs an account.
 */
export default async function AcademyLessonPage({ params, searchParams }: PageProps) {
  const found = lesson((await params).slug);
  if (!found) notFound();
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const item = academyText(found, lang);
  const { prev, next } = neighbours(item.slug);
  const [prevText, nextText] = [prev && academyText(prev, lang), next && academyText(next, lang)];
  const href = academyHref(lang);
  const n = lessonNumber(item.slug);
  const series = track(item.slug);
  const base = siteUrl();
  const t = academyText(
    { back: "← 疯四AI学院", lessonOf: n === "00" ? "零号课 · 先看这一课" : `${series.id === "media" ? "自媒体分支 · " : series.id === "use" ? "用好 AI · " : ""}第 ${n} 课 · 共 ${seriesLength(item.slug)} 课`, nextSeries: "下一个系列 →", useFirst: USE_LESSONS[0].short, media: "回到学院首页", mediaMore: "接着看 →", remember: "一句话记住", recap: "这一课，记住三件事", pager: "上一课和下一课", prev: "← 上一课", next: "下一课 →", more: "接着看 →", handbook: "工具手册", checked: `内容核对于 ${ACADEMY_CHECKED}。AI 工具变化很快，价格和功能以各家官网为准。` },
    lang,
  );

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.description,
    inLanguage: academyInLanguage(lang),
    image: `${base}${ACADEMY_IMAGE_DIR}/${item.slug}-og.jpg`,
    datePublished: "2026-12-13",
    dateModified: ACADEMY_CHECKED,
    author: { "@type": "Organization", name: "Vibe Thursday", url: base },
    isPartOf: { "@type": "Course", name: academyText("疯四AI学院", lang), url: `${base}/academy` },
    mainEntityOfPage: `${base}/academy/${item.slug}`,
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: academyText("疯四AI学院", lang), item: `${base}/academy` },
      { "@type": "ListItem", position: 2, name: item.short, item: `${base}/academy/${item.slug}` },
    ],
  };

  return (
    <div lang={c.htmlLang}>
      <JsonLd data={[article, breadcrumb]} />
      <SiteHeader lang={lang} copy={c} path={`/academy/${item.slug}`} />
      <main id="main">
        <div lang={lang === "en" ? "zh-CN" : undefined} style={{ display: "contents" }}>
        <article className="section">
          <div className="shell academy-lesson stack-6">
            <p className="academy-crumb"><Link href={href("/academy")}>{t.back}</Link></p>
            {lang === "en" && <p className="academy-tip" lang="en">{ACADEMY_EN_NOTE}</p>}
            <header className="stack-3">
              <span className="eyebrow eyebrow--pi">{t.lessonOf}</span>
              <h1 className="academy-lesson__title">{item.title}</h1>
            </header>

            <figure className="academy-lesson__cover">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
              <img src={`${ACADEMY_IMAGE_DIR}/${item.slug}.webp`} alt={item.coverAlt} width={1536} height={1024} fetchPriority="high" />
            </figure>

            <div className="academy-remember">
              <span className="academy-remember__label">{t.remember}</span>
              <p>{item.oneLiner}</p>
            </div>

            <div className="academy-body stack-4">
              <AcademyParts parts={item.body} toolNames={toolNames(lang)} hrefFor={href} />
            </div>

            <section className="academy-recap" aria-labelledby="recap">
              <h2 id="recap" className="h3">{t.recap}</h2>
              <ol>
                {item.recap.map((line) => <li key={line}>{line}</li>)}
              </ol>
            </section>

            <nav className="academy-pager" aria-label={t.pager}>
              {prevText ? (
                <Link className="academy-pager__link" href={href(`/academy/${prevText.slug}`)}>
                  <span>{t.prev}</span>
                  <strong>{prevText.short}</strong>
                </Link>
              ) : <span />}
              {nextText ? (
                <Link className="academy-pager__link academy-pager__link--next" href={href(`/academy/${nextText.slug}`)}>
                  <span>{t.next}</span>
                  <strong>{nextText.short}</strong>
                </Link>
              ) : series.id === "ai" ? (
                <Link className="academy-pager__link academy-pager__link--next" href={href(`/academy/${USE_LESSONS[0].slug}`)}>
                  <span>{t.nextSeries}</span>
                  <strong>{t.useFirst}</strong>
                </Link>
              ) : series.id === "media" ? (
                <Link className="academy-pager__link academy-pager__link--next" href={href("/academy")}>
                  <span>{t.mediaMore}</span>
                  <strong>{t.media}</strong>
                </Link>
              ) : (
                <Link className="academy-pager__link academy-pager__link--next" href={href("/academy/tools")}>
                  <span>{t.more}</span>
                  <strong>{t.handbook}</strong>
                </Link>
              )}
            </nav>

            <p className="academy-checked">{t.checked}</p>
          </div>
        </article>
      </div>
      </main>
      <SiteFooter lang={lang} copy={c} />
    </div>
  );
}
