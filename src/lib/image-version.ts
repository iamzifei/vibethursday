/**
 * Cache-busting for the site's own photos and illustrations.
 *
 * Files under /photos, /sessions and /scenes are served with a 30-day browser
 * cache. When the pictures are redrawn in place (same file names, same sizes),
 * returning visitors would keep seeing the old ones for up to a month. Every
 * <img>/<source> URL for those files goes through `img()`, which appends this
 * version; bump it whenever the files are replaced and every browser fetches
 * the new ones on its next visit.
 *
 * 2026-12-04: session photos, session posters and class images redrawn in one
 * hand-drawn style.
 */
export const IMAGE_VERSION = "20261204";

/** `url` with the current image version appended as a query string. */
export function img(url: string): string {
  return `${url}?v=${IMAGE_VERSION}`;
}

/** The share card every page points at, with the image version. */
export const OG_IMAGE = img("/og.jpg");
