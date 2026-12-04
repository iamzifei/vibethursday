import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// The sitemap line has to carry an absolute URL, and the deployment's own
// address is only known at request time.
export const dynamic = "force-dynamic";

/**
 * What crawlers may read.
 *
 * Everything public is allowed. The exclusions are all views of one person's
 * own data or of the organiser's: `/me` and `/badge` need a member session,
 * `/admin` needs the organiser's, and `/api` returns no pages at all. None of
 * them are secret by virtue of being listed here — the routes check their own
 * sessions — this only keeps them out of search results.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // `/checkin` and `/feedback` mean nothing without the code in the URL, so
      // there is nothing here for a crawler to have. Both also set
      // `robots: { index: false }` — but that only works if the page is
      // fetched, which is exactly what this prevents.
      //
      // ⚠️ Rules are prefixes: a bare "/me" also blocked "/members" and every
      // member page under it, for six weeks. Each page is therefore written as
      // exactly itself — the bare path (`$` anchors the end), with a query
      // (`?lang=`), or with a trailing slash — and nothing that merely starts
      // with the same letters.
      disallow: [
        "/admin$", "/admin?", "/admin/",
        "/me$", "/me?", "/me/",
        "/badge$", "/badge?", "/badge/",
        "/checkin$", "/checkin?", "/checkin/",
        "/feedback$", "/feedback?", "/feedback/",
        // `/order` carries a session code; `/go` changes every day and shows
        // the visitor their own order and signup, so neither belongs in an index.
        "/order$", "/order?", "/order/",
        "/go$", "/go?", "/go/",
        // The room's "who is here today" screen (2026-11-02): changes by the minute.
        "/live$", "/live?", "/live/",
        // The class workbook (class-kit.ts): forms used in the room on the day,
        // nothing for a stranger. Only the pages *under* /class — the signup
        // page itself sets its own noindex and must stay fetchable for that.
        "/class/",
        // A speaker's hand-in page (2026-11-19): one person's link, nothing to index.
        "/speak/",
        "/api/",
        // Filtered views of the member wall and the works directory
        // (2026-12-04). Every combination of tag, role, field and stage is its
        // own URL, each already noindex — but Search Console showed Google
        // spending its visits on them (they were the referring pages for the
        // home page). The unfiltered /members and /works stay crawlable.
        "/members?*tag=", "/members?*role=", "/members?*who=", "/members?*works=",
        "/works?*field=", "/works?*stage=",
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
