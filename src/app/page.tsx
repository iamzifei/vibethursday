import type { Metadata } from "next";
import Link from "next/link";
import { SessionCompare } from "@/components/SessionCompare";
import { SignupForm } from "@/components/SignupForm";
import { DaySwitch } from "@/components/DaySwitch";
import { SceneImage } from "@/components/SceneImage";
import { StickyCta } from "@/components/StickyCta";
import { dinnerConfig } from "@/lib/dinner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { currentVersion } from "@/lib/changelog";
import { coachAvailable } from "@/lib/coach";
import { capFor, SESSION_CAP } from "@/lib/capacity";
import { getCopy, resolveLang } from "@/lib/content";
import { JsonLd } from "@/components/JsonLd";
import { eventSeriesJsonLd, faqJsonLd, organizationJsonLd, pageAlternates } from "@/lib/seo";
import { countBookings, countCheckins, listWallMembers, listWharfQuestions, signupCountsBySession } from "@/lib/db";
import { archiveTotals, buildArchive } from "@/lib/archive";
import { langHref } from "@/lib/nav";
import { knownProfileFromCookie } from "@/lib/known-profile";
import { wechatLoginHref } from "@/lib/login-link";
import { LANG_PARAM } from "@/lib/content";
import { bookableSessions, formatSession, isSpecialSession, LAST_OPEN_THURSDAY, sydneyToday, TICKET_PRICE_LABEL, TICKETS_URL, TUESDAY_PAUSED } from "@/lib/sessions";
import { img, OG_IMAGE } from "@/lib/image-version";
import { Keywords } from "@/components/Keywords";


type PageProps = {
  searchParams: Promise<{ lang?: string }>;
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);

  return {
    alternates: pageAlternates("/", lang),
    title: c.meta.title,
    description: c.meta.description,
    // `images` has to be repeated here. Next.js does not merge openGraph with
    // the parent layout — declaring the key at all replaces the whole object,
    // so omitting images silently drops the social card.
    openGraph: {
      title: c.meta.title,
      description: c.meta.description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: c.meta.title }],
    },
  };
}

export default async function Page({ searchParams }: PageProps) {
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);

  // The time is appended here rather than inside formatSession, which is also
  // used on the member wall to list which sessions someone attended — "8月6日
  // （周四）上午 10:30 · 8月13日（周四）上午 10:30" would be noise there. In the
  // picker it is the point: a bare date lets someone who works weekday
  // mornings choose one without ever registering that it is a morning.
  // Full sessions are marked, not hidden: picking one joins its waitlist
  // (`capacity.ts`). A failed count must not take this page down, so it reads
  // as "nothing is full".
  const counts = await signupCountsBySession().catch(() => new Map<string, number>());
  // Who this browser is, when its remember cookie says (e.g. WeChat login).
  const knownProfile = await knownProfileFromCookie();
  // Thursdays plus any open Build Tuesday, in date order. A Tuesday carries its
  // own time and room in the label and its own cap (`capFor`), and is flagged
  // so the form can point people who build things at it.
  const sessions = bookableSessions(6).map((value) => {
    const tuesday = isSpecialSession(value);
    const full = (counts.get(value) ?? 0) >= capFor(value);
    return {
      value,
      label:
        `${formatSession(value, lang)} · ${tuesday ? c.signup.sessionTimeSuffixTuesday : c.signup.fields.sessionTimeSuffix}` +
        (full ? ` · ${c.signup.fields.sessionFull}` : ""),
      full,
      tuesday,
    };
  });

  // The next *Thursday*: the pill, the seats warning and the structured data
  // below are all about the weekly meetup, never the Tuesday.
  const nextSession = sessions.find((session) => !session.tuesday);
  const tuesdayOpen = sessions.some((session) => session.tuesday);
  // Whether the next session is full. No count of places left or of people
  // signed up is shown anywhere on the site (James 2026-10-24).
  const nextFull = nextSession ? (counts.get(nextSession.value) ?? 0) >= SESSION_CAP : false;


  // The "live" band: the same public totals and photos the archive shows
  // (sessions held, member cards, questions on the Wharf). Never a count of
  // people signed up (James 2026-10-24). A failed query only hides the numbers.
  const archive = await Promise.all([listWallMembers(), listWharfQuestions(), countCheckins(), countBookings()])
    .then(([wall, questions, attendance, bookings]) => {
      const rows = buildArchive(c.gallery.sessions, wall, questions, attendance, bookings, lang === "en" ? "en" : "zh", sydneyToday().toISOString().slice(0, 10));
      return { rows, totals: archiveTotals(rows, wall.length, 0, questions.filter((q) => q.lane === "question").length) };
    })
    .catch(() => null);
  // Newest first: the latest morning's first photo leads, then one from each
  // of the mornings before it.
  const livePhotos = (archive?.rows ?? c.gallery.sessions.map((s) => ({ ...s, index: 0 })))
    .filter((row) => row.photos.length > 0)
    .slice(0, 5)
    .map((row) => ({ ...row.photos[0], date: row.date }));

  // The document is declared zh-CN in the layout, so the English view
  // re-declares its own language here for screen-reader pronunciation.
  return (
    <div lang={c.htmlLang}>
      {/* The meetup as facts a crawler can quote: who runs it, when the next
          two are and where, and the FAQ. All generated from the same copy the
          page renders — see `@/lib/seo`. */}
      <JsonLd
        data={[
          organizationJsonLd(c),
          // Thursdays only: the series is "every Thursday at The Avenue", and a
          // Tuesday in it would be published with Thursday's time and venue.
          eventSeriesJsonLd(sessions.filter((session) => !session.tuesday).slice(0, 2).map((session) => session.value), lang, c),
          faqJsonLd(c),
        ]}
      />
      <SiteHeader lang={lang} copy={c} path="/" />

      <main id="main">
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="hero hero--pi">
          <div className="shell stack-6">
            {/* The one line that says when the next one is: a live pill. It
                links to that Thursday's own page, which before the day is its
                introduction. */}
            {nextSession && (
              <Link
                className="pill pill--live write"
                style={{ alignSelf: "flex-start", ["--i" as string]: 0 }}
                href={langHref(`/sessions/${nextSession.value}`, lang)}
              >
                <span className="dot dot--pulse" aria-hidden="true" />
                {`${c.hero.nextPrefix}${nextSession.label}`}
              </Link>
            )}

            {/* Paper & Ink headline (2026-12-04): the fact on the first line,
                the second line "written in ink". Both lines are the h1, so the
                brand name and what it is are one heading for a crawler. Each
                line writes itself in from the left (.write): a clip-path, not
                opacity, so the text still counts as painted for LCP. */}
            <h1 className="pi-title">
              <span className="write" style={{ ["--i" as string]: 1 }}>{c.hero.titleLine}</span>{" "}
              <span className="ink-line write" style={{ ["--i" as string]: 2 }}>{c.hero.inkLine}</span>
            </h1>

            <p className="body-lg" style={{ maxWidth: "36ch", color: "var(--fg1)" }}>
              {c.hero.ledePre}
              <span className="mark mark--now">{c.hero.ledeMark}</span>
              {c.hero.ledePost}
            </p>

            {/* Two buttons while the free December session is still open: the
                free one is the main one, the ticket the quiet one with its
                price on it. Once nothing free is left, the ticket is the main
                button. */}
            <div className="hero__actions">
              {nextSession && (
                <a className="btn btn--primary" href="#signup">
                  {c.hero.cta}
                </a>
              )}
              {LAST_OPEN_THURSDAY && (
                <a
                  className={`btn ${nextSession ? "btn--secondary" : "btn--primary"}`}
                  href={TICKETS_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {c.hero.ticketButton}
                  <span className="btn__tag">{TICKET_PRICE_LABEL}</span>
                </a>
              )}
            </div>

            <div className="hero__visual ink-bloom">
              <SceneImage id="scene-1" alt={c.hero.sceneAlt} eager />
            </div>

            {/* Compact facts: when, where, cost. */}
            <dl className="fact-row">
              {c.hero.facts.map((fact) => (
                <div className="fact-row__item" key={fact.label}>
                  <dt className="eyebrow" style={{ color: "var(--fg3)" }}>
                    {fact.label}
                  </dt>
                  <dd className="stack-1" style={{ margin: 0, color: "var(--fg1)", fontWeight: 500 }}>
                    <span>{fact.value}</span>
                    {fact.href &&
                      (fact.href.startsWith("http") ? (
                        <a href={fact.href} target="_blank" rel="noopener noreferrer" style={{ display: "block", fontWeight: 400, fontSize: "var(--text-sm)" }}>
                          {fact.linkLabel}
                        </a>
                      ) : (
                        <Link href={langHref(fact.href, lang)} style={{ display: "block", fontWeight: 400, fontSize: "var(--text-sm)" }}>
                          {fact.linkLabel}
                        </Link>
                      ))}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="stack-2">
              {LAST_OPEN_THURSDAY && (
                <p className="body-sm" style={{ margin: 0 }}>
                  {c.hero.breakNote}
                </p>
              )}
              {/* Only "full", never a number (James 2026-10-24). */}
              {nextSession && nextFull && (
                <p className="body-sm" style={{ margin: 0, color: "var(--warning)" }}>
                  {c.hero.capacityFull}
                </p>
              )}
              {/* The one link the group is given. */}
              <Link className="body-sm hl" href={langHref("/go", lang)}>
                {c.hero.goLink}
              </Link>
              {/* The version number: still being worked on, and the changes
                  are written down. */}
              <Link className="mono hero-version" href={langHref("/changelog", lang)}>
                {c.changelog.versionLabel.replace("{v}", currentVersion())} →
              </Link>
            </div>
          </div>
        </section>

        {/* ── 01 The room (2026-12-04) ─────────────────────────────────
            Pictures first, words second: the latest mornings, redrawn, and
            three numbers anyone can check on /sessions. Replaces the single
            album that used to sit further down. */}
        <section className="section section--pi" id="live">
          <div className="shell stack-8">
            <div className="stack-4 reveal">
              <span className="eyebrow eyebrow--pi">{c.live.eyebrow}</span>
              <h2 className="pi-h2">
                <span>{c.live.titleLine}</span>
                <span className="ink-line">{c.live.inkLine}</span>
              </h2>
            </div>

            {livePhotos.length > 0 && (
              <div className="pi-mosaic">
                {livePhotos.map((photo, index) => (
                  <a className="ink-bloom" key={photo.src} href={langHref(`/sessions/${photo.date}`, lang)}>
                    <picture>
                      <source
                        type="image/avif"
                        srcSet={`${img(`${photo.src}-800.avif`)} 800w, ${img(`${photo.src}-1200.avif`)} 1200w`}
                        sizes={index === 0 ? "(min-width: 48rem) 440px, 100vw" : "(min-width: 48rem) 220px, 50vw"}
                      />
                      <img
                        src={img(`${photo.src}-800.jpg`)}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  </a>
                ))}
              </div>
            )}

            {archive && (
              <dl className="pi-stats reveal">
                {[
                  { value: archive.totals.sessions, label: c.live.stats.sessions },
                  { value: archive.totals.cards, label: c.live.stats.cards },
                  { value: archive.totals.questions, label: c.live.stats.questions },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="pi-stat__label">{stat.label}</dt>
                    <dd className="pi-stat__value" style={{ margin: 0 }}>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div>
              <Link className="btn btn--secondary" href={langHref("/sessions", lang)}>
                {c.gallery.archiveCta}
              </Link>
            </div>
          </div>
        </section>

        {/* ── 02 What AI can do for you (2026-12-05) ──────────────────
            The page's value proposition: what AI does in a business, cut by
            the needs people bring (more customers, fewer hours, selling what
            they built). The format of a Thursday is the lede under it. */}
        <section className="section section--pi" id="value">
          <div className="shell stack-8">
            <div className="stack-4 reveal">
              <span className="eyebrow eyebrow--pi">{c.value.eyebrow}</span>
              <h2 className="pi-h2">
                <span><Keywords text={c.value.titleLine} /></span>
                <span className="ink-line"><Keywords text={c.value.inkLine} /></span>
              </h2>
              <p className="body-lg" style={{ maxWidth: "40ch" }}>{c.value.lede}</p>
            </div>
            <div className="pi-cards">
              {c.value.items.map((item, index) => (
                <article className="pi-card reveal" key={item.scene}>
                  <div className="pi-card__img ink-bloom">
                    <SceneImage id={item.scene} alt="" sizes="(min-width: 720px) 280px, 90vw" />
                  </div>
                  <span className="pi-card__num">{String(index + 1).padStart(2, "0")}</span>
                  <h3><Keywords text={item.title} /></h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Three ways in (2026-11-02) ───────────────────────────────
            One main path and two side ones. Thursday is the default because
            that is what the sign-up data says people come for; it is the only
            card drawn as the primary. Plain <a>, not <Link>: see the WeChat
            note on the old teaser cards — a full page load always works there. */}
        <section className="section section--tight" id="paths">
          <div className="shell stack-6">
            <div className="stack-3">
              <span className="eyebrow eyebrow--pi">{c.paths.eyebrow}</span>
              <h2>{c.paths.title}</h2>
            </div>

            <div className="paths">
              {c.paths.items.filter((item) => !(TUESDAY_PAUSED && item.key === "tuesday")).map((item) => (
                <a
                  key={item.key}
                  className={`path-card${item.tag ? " path-card--main" : ""}`}
                  // "#signup" has no form to land on once no free Thursday is left:
                  // the ticket section takes its place.
                  href={item.href === "#signup" && !nextSession ? "#tickets" : item.href.startsWith("#") ? item.href : langHref(item.href, lang)}
                >
                  <SceneImage id={item.scene} alt="" sizes="(min-width: 720px) 300px, 34vw" />
                  <span className="path-card__text">
                    {item.tag && <span className="path-card__tag">{item.tag}</span>}
                    <span className="path-card__title">{item.title}</span>
                    <span className="path-card__body">{item.body}</span>
                    <span className="path-card__cta">{item.cta} →</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>


        {/* ── Tickets (2026-12-04) ──────────────────────────────────
            When no free Thursday is left to sign up for, the form has nothing
            to offer, so its place goes to the one thing that is open: the
            ticketed mornings from 18 February. Every line here is a decided
            fact (James 2026-12-03); the refund rules are their own page. */}
        {!nextSession && LAST_OPEN_THURSDAY && (
          <section className="section section--pi" id="tickets">
            <div className="shell stack-6">
              <div className="stack-4 reveal">
                <span className="eyebrow eyebrow--pi">{c.tickets.eyebrow}</span>
                <h2 className="pi-h2">
                  <span>{c.tickets.titleLine}</span>
                  <span className="ink-line">{c.tickets.inkLine}</span>
                </h2>
              </div>
              <ul className="pi-cards" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {c.tickets.points.map((point) => (
                  <li className="pi-card" key={point.title}>
                    <h3>{point.title}</h3>
                    <p>{point.body}</p>
                  </li>
                ))}
              </ul>
              <div className="hero__actions">
                <a className="btn btn--primary" href={TICKETS_URL} rel="noopener noreferrer" target="_blank">
                  {c.hero.ticketButton}
                  <span className="btn__tag">{TICKET_PRICE_LABEL}</span>
                </a>
                <Link className="btn btn--secondary" href={langHref("/refunds", lang)}>
                  {c.tickets.refundLink}
                </Link>
              </div>
            </div>
          </section>
        )}

        {nextSession && (
        <section className="section" id="signup">
          <div className="shell stack-8">
            <div className="stack-4">
              <span className="eyebrow">{c.signup.eyebrow}</span>
              {/* Thursday or Tuesday, one tap either way (2026-11-02). */}
              {tuesdayOpen && <DaySwitch lang={lang} copy={c.daySwitch} current="thursday" />}
              {/* Title, then one line on where people go — no second line
                  restating the title (2026-10-05 tidy-up). */}
              <h2>{c.signup.title}</h2>
              {/* The split, said before the form rather than inside it: what
                  Thursday is, and where the other two kinds of people go.
                  Only while a Tuesday is open — otherwise it points nowhere. */}
              {/* Thursday and Tuesday side by side (2026-10-15), so nobody has
                  to guess which one is theirs or where Tuesday's form is. */}
              {/* Folded (2026-11-02): the table used to push the form a whole
                  screen down. One line says where Tuesday is; the table is a tap away. */}
              {/* Thursday against Tuesday: nothing to compare while Tuesday is paused. */}
              {!TUESDAY_PAUSED && (
              <details className="compare-fold">
                <summary className="body-sm">{c.signup.compareFold}</summary>
              <SessionCompare
                compare={c.signup.compare}
              />
              </details>
              )}
              {/* Outside the fold, so the way to Tuesday stays one tap away. */}
              {tuesdayOpen && (
                <a className="body-sm" href={langHref("/tuesday", lang)}>{c.signup.compare.tuesday.cta} →</a>
              )}
              <a className="body-sm" href="#rules" style={{ color: "var(--fg3)" }}>
                {c.signup.rulesNote}
              </a>
            </div>

            <SignupForm
              lang={lang}
              copy={c.signup}
              sessions={sessions}
              dinner={dinnerConfig()}
              knownProfile={knownProfile}
              wechatBind={(() => {
                const href = knownProfile && !knownProfile.wechatLinked ? wechatLoginHref("/#signup", LANG_PARAM[lang]) : null;
                return href ? { href, label: c.login.bindEntry } : null;
              })()}
              wechatLogin={(() => {
                const href = wechatLoginHref("/#signup", LANG_PARAM[lang]);
                return href ? { href, label: c.login.entry, hint: c.login.entryHint, or: c.login.orFill } : null;
              })()}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
              // The Wharf's "help me ask this better", on the box where most
              // vague questions are written. Its button is the Wharf's own
              // words; the verdicts and the (shorter) disclosure are the
              // signup's, from `c.signup.coach`.
              coach={
                coachAvailable()
                  ? {
                      coachCta: c.wharf.coachCta,
                      coachAgain: c.wharf.coachAgain,
                      working: c.wharf.working,
                      ...c.signup.coach,
                    }
                  : null
              }
            />

            {/* Deliberately outside the form. Someone deciding whether to come
                should see what a session costs before committing — but the
                moment it sits among the fields it reads as a step, and an
                optional thing that looks like a step is no longer optional. */}
            <p className="body-sm" style={{ color: "var(--fg3)", maxWidth: "62ch" }}>
              {c.signup.supportNote}
              <Link href={langHref("/support", lang)}>
                {c.signup.supportNoteCta}
              </Link>
              {c.signup.supportNoteTail}
            </p>
          </div>
        </section>
        )}

        {/* ── First time: three steps (2026-11-02) ─────────────────────
            Replaces "what this is", the five rules, "what has accumulated",
            "who it is for" and the six-slot run of show — five sections a
            first-time visitor had to read through. The run of show and the
            rules are still here, folded; the community pages are in the nav.
            `id="schedule"` stays because the changelog links to it, and
            `id="rules"` because the form's "you agree to the rules" does. */}
        <section className="section" id="schedule">
          <div className="shell stack-8">
            <div className="stack-3">
              <span className="eyebrow eyebrow--pi">{c.howto.eyebrow}</span>
              <h2>{c.howto.title}</h2>
            </div>

            <ol className="first-steps">
              {c.howto.steps.map((step, index) => (
                <li className="first-step" key={step.title}>
                  <span className="first-step__num" aria-hidden="true">{index + 1}</span>
                  <span className="stack-1">
                    <span className="first-step__title">{step.title}</span>
                    <span className="first-step__body">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="stack-3">
              <details className="disclosure">
                <summary className="h3" style={{ fontSize: "var(--text-lg)" }}>{c.howto.scheduleFold}</summary>
                <div className="faq-answer">
                  {c.schedule.slots.map((slot) => (
                    <div className="slot" key={slot.time}>
                      <span className="slot__time">{slot.time}</span>
                      <div className="stack-2">
                        <span className="slot__title">{slot.title}</span>
                        <span className="slot__note">{slot.note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </details>

              <details className="disclosure" id="rules">
                <summary className="h3" style={{ fontSize: "var(--text-lg)" }}>{c.howto.rulesFold}</summary>
                <ol className="stack-4 faq-answer" style={{ listStyle: "none", margin: 0 }}>
                  {c.rules.items.map((item, index) => (
                    <li className="rule" key={item}>
                      <span className="rule__num">{String(index + 1).padStart(2, "0")}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
                <p className="body-sm faq-answer">
                  <Link href={langHref("/guide", lang)}>{c.rules.more}</Link>
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* ── NSW Small Business Month 2026 thank-you ─────────────── */}
        <section className="section" id="nsw-thanks">
          <div className="shell stack-8">
            <div className="stack-4">
              <span className="eyebrow">{c.thanks.eyebrow}</span>
              <h2>{c.thanks.title}</h2>
              <p className="body-lg" style={{ maxWidth: "62ch" }}>
                {c.thanks.lede}
              </p>
            </div>

            <div className="gallery">
              {[
                { src: "/sbm/certificate-2026.webp", width: 1988, height: 1406, alt: c.thanks.certificateAlt, label: c.thanks.certificate },
                { src: "/sbm/thank-you-letter-2026.webp", width: 1406, height: 1988, alt: c.thanks.letterAlt, label: c.thanks.letter },
              ].map((doc) => (
                <figure className="stack-2" style={{ margin: 0 }} key={doc.src}>
                  <a className="gallery__item" href={doc.src} target="_blank" rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={doc.src} alt={doc.alt} width={doc.width} height={doc.height} loading="lazy" decoding="async" />
                  </a>
                  <figcaption className="body-sm">{doc.label}</figcaption>
                </figure>
              ))}
            </div>

            <p className="body-sm" style={{ color: "var(--fg3)" }}>
              {c.thanks.note}
            </p>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────────── */}
        <section className="section">
          <div className="shell stack-8">
            <div className="stack-4">
              <span className="eyebrow eyebrow--pi">{c.faq.eyebrow}</span>
              <h2>{c.faq.title}</h2>
            </div>

            <div className="stack-6">
              {/* Each answer folded behind its question since 2026-09-24: open,
                  the section was 2.1 screens on a phone. The questions are the
                  scannable part; the answers open with no JavaScript. The FAQ
                  structured data is built from the copy, not from this markup,
                  so folding it changes nothing a search engine reads. */}
              {c.faq.items.map((item) => (
                <details className="disclosure" key={item.q}>
                  <summary className="h3" style={{ fontSize: "var(--text-lg)" }}>
                    {item.q}
                  </summary>
                  {/* The link sits inside the sentence rather than trailing it.
                      An answer that says "pick «mornings do not work»" should
                      make those words the thing you click.

                      Note what is NOT here: `className="body-sm"` on the anchor.
                      `.body-sm` sets a colour and a class outranks the bare `a`
                      rule in globals.css, so styling the anchor that way paints
                      links in body grey and they stop looking like links. The
                      size comes from the paragraph; the anchor only inherits. */}
                  {/* Inset to line up with the question above it. Without its
                      own padding the answer ran flush against the box's left
                      edge while the question sat 16px in (2026-09-25). */}
                  <p className="body-sm faq-answer">
                    {item.a}
                    {item.href &&
                      (item.href.startsWith("#") ? (
                        // Same-page anchor: routing here would reload the whole
                        // page to scroll a few hundred pixels.
                        <a href={item.href}>{item.linkLabel}</a>
                      ) : (
                        <Link href={langHref(item.href, lang)}>
                          {item.linkLabel}
                        </Link>
                      ))}
                    {item.aTail}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Contact ──────────────────────────────────────────────── */}
        <section className="section" id="contact">
          <div className="shell stack-8">
            <div className="stack-4">
              <span className="eyebrow eyebrow--pi">{c.contact.eyebrow}</span>
              <h2>{c.contact.title}</h2>
              <p className="body-lg" style={{ maxWidth: "62ch" }}>
                {c.contact.lede}
              </p>
            </div>

            <figure className="qr-card" style={{ margin: 0 }}>
              {/* Intrinsic size is given so the plate does not reflow once the
                  image loads. Not lazy-loaded: someone scrolling here is about
                  to scan it, and a late-arriving QR is a broken QR. */}
              {/* Plain img, not next/image: this is an 8 KB code that has to
                  stay pixel-exact. Anything that resamples or re-encodes it
                  risks a QR that some scanners cannot read, and there is no
                  bandwidth to win here. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/wechat-qr.png"
                alt={c.contact.alt}
                width={712}
                height={712}
                decoding="async"
              />
              <figcaption>{c.contact.caption}</figcaption>
            </figure>
          </div>
        </section>
        {/* The way in, a tap away from anywhere on the page (2026-11-02).
            Hidden while the first screen's button or the form is in view. */}
        {nextSession && <StickyCta href="#signup" label={c.hero.stickyLabel} cta={c.hero.cta} />}
        {!nextSession && LAST_OPEN_THURSDAY && <StickyCta href="#tickets" label={c.tickets.stickyLabel} cta={c.hero.ticketButton} />}
      </main>

      <SiteFooter lang={lang} copy={c} support />
    </div>
  );
}
