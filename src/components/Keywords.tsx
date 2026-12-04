import { parseKeywords } from "@/lib/keywords";

/**
 * Renders copy that uses the [[mark]] / ~~strike~~ markers (see lib/keywords).
 * Marks brush in and strikes draw across as the line scrolls into view; both
 * are pure CSS (animation-timeline: view()), so with no support or with
 * reduced motion the finished state simply shows. A server component: no JS.
 */
export function Keywords({ text }: { text: string }) {
  return (
    <>
      {parseKeywords(text).map((part, index) => {
        if (part.kind === "mark") return <span key={index} className="mark mark--scroll">{part.text}</span>;
        if (part.kind === "strike") return <span key={index} className="strike strike--scroll">{part.text}</span>;
        return part.text;
      })}
    </>
  );
}
