import type { Metadata, Viewport } from "next";
// Allo, the default Latin typeface (friendly build, ~385 KB, self-hosted).
import "allo-font/friendly";
import "./globals.css";
import { OG_IMAGE } from "@/lib/image-version";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  // Kept in step with `copy.zh.meta` in content.ts, which every page overrides
  // this with; this is only what a route without its own metadata falls back to.
  title: "Vibe Thursday · 悉尼最火的华人 AI 线下聚会 · 每周四上午 · Sydney AI Meetup",
  description:
    "悉尼最火的华人 AI 线下聚会，2026 年 8 月起每周四上午 10:30 在悉尼。一群在做东西的人围一张桌子，聊各自在用 AI 干什么、卡在哪。想给大家看点东西可以，只来听也完全没问题。",
  openGraph: {
    type: "website",
    siteName: "Vibe Thursday",
    locale: "zh_CN",
    alternateLocale: "en_AU",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Vibe Thursday · 悉尼最火的华人 AI 线下聚会" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // No maximum-scale or user-scalable=no: pinch-zoom must stay available.
  themeColor: "#0a0b0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The document language is Chinese because that is the default experience.
  // The English view re-declares `lang` on its own wrapper, so assistive
  // technology still switches pronunciation correctly.
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
