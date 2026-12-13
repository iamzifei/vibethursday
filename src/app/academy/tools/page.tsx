import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ACADEMY_IMAGE_DIR } from "@/lib/academy";
import { ACADEMY_EN_NOTE, academyAlternates, academyHref, academyText } from "@/lib/academy-lang";
import { ACADEMY_TOOLS, TOOL_GROUPS, TOOLS_CHECKED } from "@/lib/academy-tools";
import { getCopy } from "@/lib/content";
import { resolveLang } from "@/lib/lang";

type PageProps = { searchParams: Promise<{ lang?: string }> };

const META = {
  title: "AI 工具手册：怎么下载、注册、收不收费 · 疯四AI学院",
  description: "ChatGPT、Claude、Gemini、DeepSeek、豆包、Kimi、Codex、即梦、可灵、剪映 CapCut、ChatCut、ElevenLabs、Suno 等 AI 工具：在澳洲怎么下载注册、免费能做什么、付费多少钱、第一次怎么用。",
};

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const lang = resolveLang((await searchParams).lang);
  const meta = academyText(META, lang);
  const image = { url: `${ACADEMY_IMAGE_DIR}/tools-map-og.jpg`, width: 1200, height: 630, alt: academyText("桌上摊开一张手绘地图，上面摆着各种工具形状的小木块", lang) };
  return {
    title: meta.title,
    description: meta.description,
    alternates: academyAlternates("/academy/tools", lang),
    openGraph: { url: "/academy/tools", siteName: "Vibe Thursday", title: meta.title, description: meta.description, images: [image] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [image.url] },
  };
}

/**
 * The tool handbook (疯四AI学院, 2026-12-13): every tool the lessons mention,
 * grouped by what you want to do, each linking to its own page.
 */
export default async function AcademyToolsPage({ searchParams }: PageProps) {
  const lang = resolveLang((await searchParams).lang);
  const c = getCopy(lang);
  const href = academyHref(lang);
  const tools = academyText(ACADEMY_TOOLS, lang);
  const groups = academyText(TOOL_GROUPS, lang);

  return (
    <div lang={c.htmlLang}>
      <SiteHeader lang={lang} copy={c} path="/academy/tools" />
      <main id="main">
        <div lang={lang === "en" ? "zh-CN" : undefined} style={{ display: "contents" }}>
        <section className="section academy-hero">
          <div className="shell stack-6">
            <p className="academy-crumb"><Link href={href("/academy")}>{academyText("← 疯四AI学院", lang)}</Link></p>
            {lang === "en" && <p className="academy-tip" lang="en">{ACADEMY_EN_NOTE}</p>}
            <span className="eyebrow eyebrow--pi">{academyText(`工具手册 · ${tools.length} 个工具`, lang)}</span>
            <h1 className="pi-title">
              <span>{academyText("AI 工具手册", lang)}</span>
              <span className="ink-line">{academyText("下载、注册、收费、上手", lang)}</span>
            </h1>
            <p className="body-lg">{academyText("按你要做的事找。每个工具都写了：在澳洲怎么注册、免费能做什么、付费多少钱、第一次怎么用。别全装，每类挑一个就够。", lang)}</p>
            <p className="academy-tip academy-tip--ok">{academyText("还不知道该选哪类？先看第 8 课「做什么用什么 AI」和第 9 课「AI 工具地图」。", lang)} <Link href={href("/academy/tools-map")}>{academyText("去看工具地图 →", lang)}</Link></p>
          </div>
        </section>

        {groups.map((group) => (
          <section key={group.id} className="section academy-stage">
            <div className="shell stack-4">
              <h2 className="h3">{group.title}</h2>
              <ul className="academy-tools">
                {tools.filter((item) => item.group === group.id).map((item) => (
                  <li key={item.slug}>
                    <Link className="academy-toolcard" href={href(`/academy/tools/${item.slug}`)}>
                      <span className="academy-toolcard__head">
                        <strong>{item.name}</strong>
                        <span className={`academy-origin academy-origin--${item.origin === "海外" ? "intl" : "cn"}`}>{academyText(item.origin, lang)}</span>
                      </span>
                      <span className="body-sm">{item.oneLiner}</span>
                      <span className="academy-toolcard__free">{academyText("免费：", lang)}{item.free}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        <section className="section">
          <div className="shell">
            <p className="academy-checked">{academyText(`以上信息核对于 ${TOOLS_CHECKED}。价格常变，在澳洲买还可能显示澳元，一律以各家官网为准。`, lang)}</p>
          </div>
        </section>
      </div>
      </main>
      <SiteFooter lang={lang} copy={c} />
    </div>
  );
}
