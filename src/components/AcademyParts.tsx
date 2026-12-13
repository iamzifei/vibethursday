import Link from "next/link";
import { MiniMarkdown } from "@/components/MiniMarkdown";
import type { AcademyPart } from "@/lib/academy";
import { parseMiniMarkdown, parseInline, type Block, type Inline } from "@/lib/mini-markdown";
import { InlineText } from "@/components/MiniMarkdown";

/** A short string with `**bold**` and links, rendered inline (no paragraph). */
function Rich({ text }: { text: string }) {
  return <InlineText parts={parseInline(text)} />;
}

/**
 * Internal links in the running text keep the reader's language: a link to
 * /academy/tools from a Traditional page goes to the Traditional handbook.
 * Files (the PDF) are left alone.
 */
function withLang(blocks: Block[], hrefFor: (path: string) => string): Block[] {
  const fix = (parts: Inline[]) =>
    parts.map((part) => (part.href && part.href.startsWith("/") && !/\.[a-z0-9]+$/i.test(part.href) ? { ...part, href: hrefFor(part.href) } : part));
  return blocks.map((block) => {
    if (block.type === "p") return { ...block, parts: fix(block.parts) };
    if (block.type === "ul" || block.type === "ol") return { ...block, items: block.items.map(fix) };
    return block;
  });
}

/**
 * The body of an academy lesson (疯四AI学院, 2026-12-13).
 *
 * Running text goes through the site's mini-markdown, so it is rendered as
 * React elements and never as HTML. The other parts are the pictures a
 * beginner actually reads: a two-sided comparison, cards, a numbered flow
 * with arrows, the "box" an agent lives in, and a table that turns into
 * stacked cards on a phone (a three-column table is unreadable at 390px).
 *
 * `toolNames` maps a tool slug to its display name; the tool chips link to
 * that tool's page in the handbook. `hrefFor` adds the reader's language.
 */
export function AcademyParts({
  parts,
  toolNames,
  hrefFor,
}: {
  parts: AcademyPart[];
  toolNames: Record<string, string>;
  hrefFor: (path: string) => string;
}) {
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") return <MiniMarkdown key={index} blocks={withLang(parseMiniMarkdown(part), hrefFor)} />;

        if ("tip" in part) {
          return (
            <p key={index} className={`academy-tip${part.tone ? ` academy-tip--${part.tone}` : ""}`}>
              <Rich text={part.tip} />
            </p>
          );
        }

        if ("compare" in part) {
          return (
            <div key={index} className="academy-compare">
              {[part.compare.left, part.compare.right].map((side) => (
                <div key={side.tag} className={`academy-compare__side${side.good ? " academy-compare__side--good" : ""}`}>
                  <span className="academy-compare__tag">{side.tag}</span>
                  <p><Rich text={side.text} /></p>
                </div>
              ))}
            </div>
          );
        }

        if ("cards" in part) {
          return (
            <ul key={index} className="academy-cards">
              {part.cards.map((card) => (
                <li key={card.title} className="academy-card">
                  <strong>{card.title}</strong>
                  <p><Rich text={card.text} /></p>
                </li>
              ))}
            </ul>
          );
        }

        if ("flow" in part) {
          return (
            <ol key={index} className="academy-flow">
              {part.flow.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
          );
        }

        if ("box" in part) {
          const box = part.box;
          return (
            <figure key={index} className="academy-box" aria-label={`${box.insideLabel}：${box.inside.join("，")}；${box.outsideLabel}：${box.outside.join("，")}`}>
              <div className="academy-box__crate">
                <span className="academy-box__label">{box.insideLabel}</span>
                <div className="academy-box__brain">{box.center}</div>
                <ul>
                  {box.inside.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="academy-box__hands">
                <span className="academy-box__label">{box.outsideLabel}</span>
                <ul>
                  {box.outside.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </figure>
          );
        }

        if ("table" in part) {
          const [first, ...restHead] = part.table.head;
          return (
            <div key={index} className="academy-table">
              <table>
                <thead>
                  <tr>{part.table.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
                </thead>
                <tbody>
                  {part.table.rows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row" data-label={first}>{row[0]}</th>
                      {row.slice(1).map((cell, n) => <td key={n} data-label={restHead[n]}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if ("figure" in part) {
          return (
            <figure key={index} className="blog-figure">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized webp from our own folder */}
              <img src={part.figure.src} alt={part.figure.alt} width={1536} height={1024} loading="lazy" decoding="async" />
            </figure>
          );
        }

        if ("shots" in part) {
          return (
            <ol key={index} className="academy-manual">
              {part.shots.map((shot, n) => (
                <li key={shot.img}>
                  <p className="academy-manual__text">
                    <span className="academy-manual__num" aria-hidden="true">{n + 1}</span>
                    <Rich text={shot.text} />
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element -- our own screenshots, phone-shaped */}
                  <img src={shot.img} alt={shot.text} loading="lazy" decoding="async" />
                </li>
              ))}
            </ol>
          );
        }

        if ("tools" in part) {
          return (
            <ul key={index} className="academy-chips">
              {part.tools.map((slug) => (
                <li key={slug}>
                  <Link href={hrefFor(`/academy/tools/${slug}`)}>{toolNames[slug] ?? slug} →</Link>
                </li>
              ))}
            </ul>
          );
        }

        return null;
      })}
    </>
  );
}
