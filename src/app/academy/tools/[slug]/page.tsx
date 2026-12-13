import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ACADEMY_IMAGE_DIR, lesson } from "@/lib/academy";
import { ACADEMY_EN_NOTE, academyAlternates, academyHref, academyInLanguage, academyText } from "@/lib/academy-lang";
import { ACADEMY_TOOLS, tool, TOOLS_CHECKED } from "@/lib/academy-tools";
import { getCopy } from "@/lib/content";
import { resolveLang } from "@/lib/lang";
import { siteUrl } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export function generateStaticParams() {
  return ACADEMY_TOOLS.map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const found = tool((await params).slug);
  if (!found) return {};
  const lang = resolveLang((await searchParams).lang);
  const item = academyText(found, lang);
  const title = academyText(`${found.name} 怎么用：下载、注册、收费和上手教程 · 疯四AI学院`, lang);
  const description = `${item.oneLiner}${item.signup}`;
  const path = `/academy/tools/${item.slug}`;
  // Shared into WeChat more than anywhere: give it its own title and the handbook's picture.
  const image = { url: `${ACADEMY_IMAGE_DIR}/tools-map-og.jpg`, width: 1200, height: 630, alt: item.name };
  return {
    title,
    description,
    alternates: academyAlternates(path, lang),
    openGraph: { url: path, siteName: "Vibe Thursday", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/**
 * One tool in the handbook (疯四AI学院, 2026-12-13), as four questions a
 * beginner asks in this order: what is it, how do I get it, does it cost
 * money, what do I do first. Then the one thing that catches people out.
 */
export default async function AcademyToolPage({ params, searchParams }: PageProps) {
  const found = tool((await params).slug);
  if (!found) notFound();
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const href = academyHref(lang);
  const item = academyText(found, lang);
  const related = found.lesson ? lesson(found.lesson) : undefined;
  const relatedText = related && academyText(related, lang);
  const t = academyText(
    { guide: "看图，一步一步来", get: "去哪下载", signup: "怎么注册", free: "免费能做什么", paid: "要花多少钱", first: "第一次怎么用", watch: "注意", open: "打开官网", lesson: "这个工具背后的概念", back: "← 工具手册" },
    lang,
  );
  const base = siteUrl();

  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: academyText(`第一次用 ${found.name}`, lang),
    inLanguage: academyInLanguage(lang),
    step: item.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
    url: `${base}/academy/tools/${item.slug}`,
  };

  return (
    <div lang={c.htmlLang}>
      <JsonLd data={[howTo]} />
      <SiteHeader lang={lang} copy={c} path={`/academy/tools/${item.slug}`} />
      <main id="main">
        <div lang={lang === "en" ? "zh-CN" : undefined} style={{ display: "contents" }}>
        <article className="section">
          <div className="shell academy-lesson stack-6">
            <p className="academy-crumb"><Link href={href("/academy/tools")}>{t.back}</Link></p>
            {lang === "en" && <p className="academy-tip" lang="en">{ACADEMY_EN_NOTE}</p>}
            <header className="stack-3">
              <span className={`academy-origin academy-origin--${found.origin === "海外" ? "intl" : "cn"}`}>{item.origin}</span>
              <h1 className="academy-lesson__title">{item.name}</h1>
              <p className="body-lg">{item.oneLiner}</p>
              <p><a className="btn btn--primary" href={item.url} target="_blank" rel="noopener noreferrer">{t.open} →</a></p>
            </header>

            {item.guide && item.guide.length > 0 && (
              <section className="stack-4" aria-labelledby="guide">
                <h2 id="guide" className="h3">{t.guide}</h2>
                <ol className="academy-manual">
                  {item.guide.map((shot, index) => (
                    <li key={shot.img}>
                      <p className="academy-manual__text">
                        <span className="academy-manual__num" aria-hidden="true">{index + 1}</span>
                        {shot.text}
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element -- our own screenshots; phone shots are 720 wide, desktop crops 1200 */}
                      <img src={shot.img} alt={shot.text} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <dl className="academy-facts">
              <div><dt>{t.get}</dt><dd>{item.platforms}</dd></div>
              <div><dt>{t.signup}</dt><dd>{item.signup}</dd></div>
              <div><dt>{t.free}</dt><dd>{item.free}</dd></div>
              <div><dt>{t.paid}</dt><dd>{item.paid}</dd></div>
            </dl>

            <section className="stack-3" aria-labelledby="first">
              <h2 id="first" className="h3">{t.first}</h2>
              <ol className="academy-flow academy-flow--steps">
                {item.steps.map((step) => <li key={step}><span>{step}</span></li>)}
              </ol>
            </section>

            <p className="academy-tip academy-tip--warn"><strong>{t.watch}：</strong>{item.watchOut}</p>

            {relatedText && (
              <Link className="card stack-1 academy-handbook" href={href(`/academy/${relatedText.slug}`)}>
                <span className="eyebrow">{t.lesson}</span>
                <strong>{relatedText.short} →</strong>
              </Link>
            )}

            <p className="academy-checked">{academyText(`核对于 ${TOOLS_CHECKED}。价格常变，以官网为准。`, lang)}</p>
          </div>
        </article>
      </div>
      </main>
      <SiteFooter lang={lang} copy={c} />
    </div>
  );
}
