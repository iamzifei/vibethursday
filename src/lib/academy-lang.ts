import { ACADEMY_TOOLS } from "@/lib/academy-tools";
import type { Lang } from "@/lib/lang";
import { langHref } from "@/lib/nav";
import { siteUrl } from "@/lib/site";
import { deepTranslate } from "@/lib/traditional";

/**
 * The academy is written in Simplified Chinese only (2026-12-13). Traditional
 * is the same text through the site's converter; English readers get the
 * Chinese with a one-line note, until an English edition is written.
 */
export function academyText<T>(value: T, lang: Lang): T {
  return lang === "zh-Hant" ? deepTranslate(value) : value;
}

/**
 * Canonical and hreflang for an academy page. The academy has no English
 * edition yet, so `?lang=en` is the Chinese text again: it is not declared as
 * an English page, and its canonical points at the Simplified one (the blog
 * and /guide/how-we-run do the same).
 */
export function academyAlternates(path: string, lang: Lang) {
  const base = siteUrl();
  return {
    canonical: lang === "zh-Hant" ? `${base}${path}?lang=zh-Hant` : `${base}${path}`,
    languages: { "zh-Hans": `${base}${path}`, "zh-Hant": `${base}${path}?lang=zh-Hant`, "x-default": `${base}${path}` },
  };
}

/** schema.org inLanguage for the text actually on the page. */
export function academyInLanguage(lang: Lang): string {
  return lang === "zh-Hant" ? "zh-Hant" : "zh-Hans";
}

/** The note shown to English readers above the Chinese text. */
export const ACADEMY_EN_NOTE = "The AI Academy is in Chinese for now. An English edition is on the way.";

/** A site path with the reader's language kept on it. */
export function academyHref(lang: Lang): (path: string) => string {
  return (path: string) => langHref(path, lang);
}

/** Tool display names by slug, in the reader's script, for the chips inside lessons. */
export function toolNames(lang: Lang): Record<string, string> {
  const names = Object.fromEntries(ACADEMY_TOOLS.map((item) => [item.slug, item.name]));
  return lang === "zh-Hant" ? deepTranslate(names) : names;
}
