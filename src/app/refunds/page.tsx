import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCopy, resolveLang, type Lang } from "@/lib/content";
import { langHref } from "@/lib/nav";
import { REFUND_COPY, type RefundCopy } from "@/lib/refund-copy";
import { deepTranslate } from "@/lib/traditional";

type PageProps = {
  searchParams: Promise<{ lang?: string }>;
};

/** The policy in one language; Traditional is converted from the Chinese. */
function refundsFor(lang: Lang): RefundCopy {
  if (lang === "en") return REFUND_COPY.en;
  if (lang === "zh") return REFUND_COPY.zh;
  return deepTranslate(REFUND_COPY.zh);
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { meta } = refundsFor(resolveLang((await searchParams).lang));
  // Reached from the ticket pages, not from search.
  return { title: meta.title, description: meta.description, robots: { index: false } };
}

/** The refund policy the ticket pages link to (2026-12-03). */
export default async function RefundsPage({ searchParams }: PageProps) {
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const r = refundsFor(lang);

  return (
    <div lang={c.htmlLang}>
      <SiteHeader lang={lang} copy={c} path="/refunds" />
      <main id="main">
        <section className="section">
          <div className="shell stack-8" style={{ maxWidth: "680px" }}>
            <div className="stack-4">
              <span className="eyebrow">{r.eyebrow}</span>
              <h1>{r.title}</h1>
              <p className="body-lg">{r.lede}</p>
            </div>
            {r.sections.map((section) => (
              <div className="stack-3" key={section.title}>
                <h2 className="h3">{section.title}</h2>
                <ul className="stack-2" style={{ margin: 0, paddingLeft: "1.2em" }}>
                  {section.items.map((item) => (
                    <li className="body" key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="body-sm">
              <Link href={langHref("/", lang)}>{r.back}</Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} copy={c} />
    </div>
  );
}
