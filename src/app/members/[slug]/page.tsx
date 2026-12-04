import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { assetLabel, cardTopic, cocreatorLabel, langSuffix, roleLabel, topicLabel } from "@/components/MemberCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCopy, resolveLang } from "@/lib/content";
import { cache } from "react";
import { getMemberBySlug as readMemberBySlug, listAnswersBy } from "@/lib/db";

// One read per request: metadata and the page both ask for the same member.
const getMemberBySlug = cache(readMemberBySlug);
import { currentMemberId } from "@/lib/member-auth";
import { formatSession, nextThursdays } from "@/lib/sessions";
import { JsonLd } from "@/components/JsonLd";
import { clipDescription } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { listWorks } from "@/lib/works";
import { OG_IMAGE } from "@/lib/image-version";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const lang = resolveLang((await searchParams).lang);
  const member = await getMemberBySlug((await params).slug);

  if (!member) return { title: getCopy(lang).members.meta.title };

  // The headline is what the person chose to say about themselves, so it is a
  // better description than anything assembled from their fields.
  // A headline alone can be two words ("连续创业者"), so the bio and who they
  // are follow it, clipped to what a results page shows (SEO audit 2026-12-05).
  const description = member.headline || member.bio
    ? clipDescription(
        [member.headline, member.bio, getCopy(lang).members.meta.memberOf.replace("{name}", () => member.display_name)]
          .filter(Boolean)
          // End each part in its own script's full stop: "AI agents." even on the Chinese page.
          .map((part) => {
            const text = String(part).trim().replace(/[。.!?！？]$/, "");
            return /[\u3400-\u9fff]$/.test(text) ? `${text}。` : `${text}. `;
          })
          .join("")
          .trim(),
      )
    : getCopy(lang).members.meta.memberOnly.replace("{name}", () => member.display_name);

  // Only a card that shows a piece of work is offered to search (2026-12-04).
  // The site audit found 109 member pages at about a hundred words each, all
  // indexable; 2026-11-02 had already kept them out of the sitemap for the
  // same reason ("only 19 of 128 cards are thick enough"). A card with a work
  // has something a searcher could want; the rest stay on the wall, unindexed.
  const hasWork = listWorks([member]).length > 0;

  return {
    title: `${member.display_name} · Vibe Thursday`,
    description,
    robots: { index: hasWork, follow: true },
    openGraph: {
      title: `${member.display_name} · Vibe Thursday`,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: member.display_name }],
    },
  };
}

export default async function MemberPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const m = c.members;

  const member = await getMemberBySlug(slug);

  if (!member) notFound();

  const upcoming = nextThursdays(1)[0];
  const topic = cardTopic(member);

  // Looking at your own card was a dead end: the only ways to edit it were the
  // wall and /me, neither of which you are on when you followed your own QR.
  /**
   * What this person has answered on the Wharf.
   *
   * ★ The reward for answering, and it is deliberately a list rather than a
   * count. "He answered these four things" says what somebody knows, which is
   * the thing this site exists to make findable; a number would be a rank.
   */
  const answers = await listAnswersBy(member.id);

  const isMine = (await currentMemberId()) === member.id;
  const workKeys = new Map(listWorks([member]).map((work) => [work.title, work.key]));

  // For machines (2026-11-02): this page is about one person — who they say
  // they are, what they know about, where else they are, what they built.
  // Only what the card already shows publicly; nothing from the signup.
  const base = siteUrl();
  const pageUrl = `${base}/members/${member.slug}`;
  const profile = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: member.display_name,
      url: pageUrl,
      ...(member.headline || member.bio ? { description: member.headline ?? member.bio } : {}),
      ...(member.tags.length > 0 ? { knowsAbout: member.tags } : {}),
      ...(member.assets.some((asset) => asset.kind === "profile" && asset.url)
        ? { sameAs: member.assets.filter((asset) => asset.kind === "profile" && asset.url).map((asset) => asset.url) }
        : {}),
      memberOf: { "@type": "Organization", name: "Vibe Thursday", url: base },
    },
    ...(listWorks([member]).length > 0
      ? { hasPart: listWorks([member]).map((work) => ({ "@type": "CreativeWork", name: work.title, url: `${base}/works/${work.key}` })) }
      : {}),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: c.works.detail.home, item: `${base}/` },
      { "@type": "ListItem", position: 2, name: m.eyebrow.replace(/^§\s*/, ""), item: `${base}/members` },
      { "@type": "ListItem", position: 3, name: member.display_name, item: pageUrl },
    ],
  };

  return (
    <div lang={c.htmlLang}>
      <JsonLd data={[profile, breadcrumb]} />
      <SiteHeader
        lang={lang}
        copy={c}
        path={`/members/${slug}`}
      />

      <main id="main">
        <section className="section">
          <div className="shell stack-8">
            <Link className="body-sm" href={`/members${langSuffix(lang)}`}>
              {m.back}
            </Link>

            <div className="mprofile">
              <Avatar
                id={member.id}
                name={member.display_name}
                hasAvatar={member.has_avatar}
                version={member.avatar_version}
                size="lg"
              />

              <div className="stack-3">
                <h1>{member.display_name}</h1>
                {member.cocreator && <span className="chip chip--stage" style={{ alignSelf: "flex-start" }}>{cocreatorLabel(lang)}</span>}
                {member.mentor && <span className="chip chip--stage" style={{ alignSelf: "flex-start" }}>{roleLabel("mentor", lang)}</span>}
                {member.builder && <span className="chip chip--stage" style={{ alignSelf: "flex-start" }}>{roleLabel("builder", lang)}</span>}
                {member.headline && (
                  <p className="body-lg" style={{ color: "var(--fg1)", fontWeight: 500 }}>
                    {member.headline}
                  </p>
                )}

                <div className="mcard__meta">
                  {member.roles.map((role) => (
                    <span className="chip" key={role}>
                      {m.roles[role]}
                    </span>
                  ))}
                  {member.sessions.length > 0 && (
                    <span className="chip chip--quiet">
                      {m.attended.replace("{n}", String(member.sessions.length))}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {isMine && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
                <a className="btn btn--secondary" href={`/me${langSuffix(lang)}`}>
                  {m.editCta}
                </a>
                <a className="btn btn--secondary" href={`/badge${langSuffix(lang)}`}>
                  {c.editor.badgeCta}
                </a>
              </div>
            )}

            {member.bio && (
              <p className="body-lg" style={{ maxWidth: "62ch", whiteSpace: "pre-wrap" }}>
                {member.bio}
              </p>
            )}

            {answers.length > 0 && (
              <div className="stack-3">
                <span className="archive__label">
                  {m.answered.replace("{n}", String(answers.length))}
                </span>
                <div className="wharf-rows">
                  {answers.map((answer, index) => (
                    <Link
                      key={index}
                      href={`/wharf${langSuffix(lang)}`}
                      className="wharf-row"
                    >
                      <span className="wharf-row__q">{answer.question}</span>
                      <span className="wharf-row__who">
                        {answer.thanked ? "🍟 " : ""}
                        {answer.asker}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {(topic || member.looking_for || member.can_help) && (
              <dl className="wants wants--lg">
                {topic && (
                  <div className="wants__row">
                    <dt>📌 {topicLabel(topic.session, upcoming, lang, m)}</dt>
                    <dd>{topic.topic}</dd>
                  </div>
                )}
                {member.looking_for && (
                  <div className="wants__row">
                    <dt>🔎 {m.lookingFor}</dt>
                    <dd>{member.looking_for}</dd>
                  </div>
                )}
                {member.can_help && (
                  <div className="wants__row">
                    <dt>🤝 {m.canHelp}</dt>
                    <dd>{member.can_help}</dd>
                  </div>
                )}
              </dl>
            )}

            {member.assets.length > 0 && (
              <div className="grid-auto">
                {member.assets.map((asset) => (
                  <div className="card stack-3" key={`${asset.kind}-${asset.title}`}>
                    <div className="mcard__meta">
                      <span className="chip">{assetLabel(asset, m)}</span>
                      {/* No link, no problem. A product that only runs on a
                          laptop is a normal thing to have on this wall. */}
                      {asset.stage && <span className="chip chip--stage">{m.stages[asset.stage]}</span>}
                    </div>

                    <h2 className="h3">
                      {/* A product links to its own page in the works directory (2026-11-02). */}
                      {workKeys.has(asset.title) && asset.kind === "product" ? (
                        <Link href={`/works/${workKeys.get(asset.title)}${langSuffix(lang)}`}>{asset.title}</Link>
                      ) : (
                        asset.title
                      )}
                    </h2>
                    {asset.tagline && <p className="body-sm">{asset.tagline}</p>}

                    {asset.url && (
                      <a
                        className="body-sm mono"
                        href={asset.url}
                        target="_blank"
                        // noopener is what stops the opened page reaching back
                        // through window.opener; nofollow keeps the wall from
                        // becoming something worth spamming for backlinks.
                        rel="noopener noreferrer nofollow"
                      >
                        {m.visit} ↗
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {member.tags.length > 0 && (
              <div className="mcard__tags">
                {member.tags.map((tag) => (
                  <Link
                    className="tag"
                    href={`/members?tag=${encodeURIComponent(tag)}${langSuffix(lang, true)}`}
                    key={tag}
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {member.sessions.length > 0 && (
              <p className="body-sm mono" style={{ color: "var(--fg3)" }}>
                {member.sessions.map((session) => formatSession(session, lang)).join(" · ")}
              </p>
            )}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} copy={c} consult={false} />
    </div>
  );
}
