import type { Metadata } from "next";
import type React from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WeChatMark } from "@/components/WeChatMark";
import { Celebration } from "@/components/Celebration";
import { SceneImage } from "@/components/SceneImage";
import { StickyCta } from "@/components/StickyCta";
import { CLASS_SCENES } from "@/lib/scenes";
import { currentAccount } from "@/lib/account";
import { getCopy } from "@/lib/content";
import { COURSE, IP_COURSE, IP_COURSE_1115, looksLikeCourseRef, REFRESHER } from "@/lib/course";
import { getCourseOrderByRef, getSignupProfile } from "@/lib/db";
import { wechatLoginHref } from "@/lib/login-link";
import { settleIfPaid } from "@/lib/card-pay";
import { stripeEnabled } from "@/lib/stripe-pay";
import { img } from "@/lib/image-version";

// Who is asking changes the form, and a reference changes the whole page.
export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ ref?: string; err?: string; other?: string; done?: string; paid?: string; error?: string }>;
};

export const metadata: Metadata = {
  title: `${IP_COURSE.title} · Vibe Thursday`,
  // Shared by link in the group and on Moments; not something to rank for,
  // and Thursdays stay the face of this site.
  robots: { index: false },
};

/** Photos from the 15 November class, redrawn with faces replaced (2026-12-04). */
const CLASS_1115_PHOTOS = [
  { src: "/photos/class-20261115-1", alt: "圆桌教室里，学员们看着前方屏幕，讲师在台前讲解", width: 1600, height: 1195 },
  { src: "/photos/class-20261115-2", alt: "讲师拿着话筒站在投影旁讲课，学员们围桌听", width: 1600, height: 2143 },
  { src: "/photos/class-20261115-3", alt: "讲师边讲边比划，前排学员认真听", width: 1600, height: 2143 },
  { src: "/photos/class-20261115-4", alt: "长条桌边的学员在电脑上跟着做，讲师在远处讲解", width: 1600, height: 1195 },
] as const;

const ERRORS: Record<string, string> = {
  missing: "名字和微信号要填一下，好让我们对上你的转账。",
  rate: "提交得太频繁了，过几分钟再试一次。",
  failed: "没提交上，请再试一次；还不行的话直接私信 James（首页最下面有他的微信二维码）。",
};

const BIZ_FOCUS_OPTIONS = [
  { value: "leads", label: "找客户、获客" },
  { value: "content", label: "做内容、营销" },
  { value: "service", label: "客服、回消息" },
  { value: "ops", label: "内部流程、省人手" },
  { value: "unsure", label: "还不知道" },
];

const INDUSTRY_OPTIONS = [
  { value: "property", label: "房产 / 建筑 / 装修" },
  { value: "finance", label: "金融 / 贷款 / 会计 / 保险" },
  { value: "professional", label: "法律 / 移民 / 留学 / 咨询" },
  { value: "food", label: "餐饮 / 食品" },
  { value: "ecommerce", label: "电商 / 零售 / 门店" },
  { value: "trade", label: "外贸 / 物流 / 制造" },
  { value: "education", label: "教育 / 培训" },
  { value: "health", label: "医疗 / 健康 / 美容" },
  { value: "media", label: "媒体 / 内容 / 营销 / 设计" },
  { value: "tech", label: "软件 / 互联网 / IT" },
  { value: "other", label: "其他" },
];

type IconName = "advisor" | "list" | "laptop" | "tool" | "handshake" | "people" | "globe" | "gift" | "calendar" | "pin" | "camera";

/**
 * The 12/13 class (`IP_COURSE`), laid out from the two 澳洲 AI 实战营 posters
 * James sent on 2026-12-02 (lecturers, modules, support after class), without
 * their QR codes: people sign up with the form below. The venue
 * notes and 老学员复训 terms still come from the posters of 2026-11-25.
 */
type Person = { name: string; photo: string; facts: string[] };

/** The three lecturers: `topic` is what they speak on, `gives` what you get from it. */
const LECTURERS: (Person & { topic: string; gives: string })[] = [
  {
    name: "悉尼妈妈 Lankey",
    photo: "lankey",
    facts: ["悉尼本地生活 IP 博主", "跨境电商 / 房产投资 / 自媒体创作者", "12 万+ 本地精准优质粉丝"],
    topic: "个人 IP 实战结果分享",
    gives: "把 AI 融入日常内容创作，轻松产出生活化短视频",
  },
  {
    name: "澳骄哥 Andy",
    photo: "andy",
    facts: ["全平台累计 300 万粉丝", "打造多个亿万级流量作品", "在澳运营多个万粉账号、爆款视频"],
    topic: "爆款视频的流量密码",
    gives: "澳洲本地爆款短视频操盘手，擅长流量转化",
  },
  {
    name: "澳洲 AI 教父 James",
    photo: "james",
    facts: [
      "AI 一人公司创始人：零员工，一个人运营数十款面向海外市场的软件产品",
      "用 AI 把软件生意做到了七位数年营收",
      "悉尼「AI 疯狂星期四」主办人，每周和各行业老板聊 AI 怎么落地",
      "全网 6 万+ AI 精准粉丝",
    ],
    topic: "如何用 AI 给自媒体人提升生产力",
    gives: "打通 AI 工具链路，从脚本到成片直接落地",
  },
];

const ASSISTANTS: Person[] = [
  { name: "Nick", photo: "nick", facts: ["澳洲短剧协会秘书长", "澳洲企业 AI 落地顾问"] },
  { name: "楚小臭", photo: "chu", facts: ["全媒体运营 / 品牌营销", "中外多平台全网 10 万+ 粉丝自媒体创作者"] },
  { name: "阿利", photo: "ali", facts: ["澳洲本地探店 & 带货达人", "全网 20 万+ 粉丝"] },
];

const MODULES: { icon: IconName; title: string; text: string }[] = [
  { icon: "tool", title: "AI 工具实操", text: "搭建可用工作流，用 AI 完成脚本、素材、成片，快速提升制作效率" },
  { icon: "globe", title: "本地市场经验", text: "结合澳洲市场做账号定位，拆解真实案例与内容打法" },
  { icon: "people", title: "IP 流量落地", text: "把 AI 能力结合个人定位，让内容更像生意抓手" },
];

/** What the assistants keep helping with after the day itself. */
const SUPPORT = ["持续答疑解惑", "新案例复盘", "辅助文案优化", "协助剪辑与工具卡点"];

/**
 * The day in outline only (James 2026-12-03): the current posters give just
 * 09:30–17:00, so no slot-by-slot times here.
 */
const SCHEDULE: { time: string; what: string }[] = [
  { time: "上午", what: "悉尼妈妈 Lankey、澳骄哥 Andy 分享" },
  { time: "中午", what: "午餐" },
  { time: "下午", what: "James 分享，分组实操（现场拍摄与 AI 剪辑）" },
];

/** 老学员复训, from the poster of the same name (James 2026-11-25). */
const REFRESH: { icon: IconName; text: string }[] = [
  { icon: "calendar", text: "共 3 次复训机会" },
  { icon: "gift", text: `每次复训费：下次${REFRESHER.priceLabel}` },
  { icon: "advisor", text: "遇到不懂的问题，都可以向导师团请教" },
];

const FAQ: { q: string; a: string }[] = [
  { q: "适合我吗？", a: "老板、创业者、自媒体新手都欢迎。" },
  { q: "可以线上学吗？", a: "可以，线上和现场同价，都是 699 澳元 + GST。报名时选「线上」就行，线上怎么进课堂，开课前在学员群里通知。午餐是给到现场的同学准备的。" },
  { q: "699 包含什么？", a: "12 月 13 日这一整天的课，含午餐，课后还有助教陪跑，价格另加 GST。上完就是老学员，之后有 3 次复训机会，每次付下次课程学费的 10% + GST；遇到不懂的问题，都可以向导师团请教。" },
  { q: "我上过之前的课（10 月 25 日或 11 月 15 日），还要付 699 吗？", a: "不用。上过课的同学来这一期算复训，付课程学费的 10% + GST。用上次报课时的微信号报名，页面会自动按复训处理，点按钮刷卡付款，金额在付款页面自动算好。" },
  { q: "我是共创会员，要付钱吗？", a: "11 月 5 日前办的共创会员（一年那种），如果还没上过任何一期课，这一期免费：用报名周四时的微信登录，再点报名，就直接确认了，不用转账。已经上过课的共创会员，这一期算复训，付课程学费的 10% + GST。之后办的 4 周会员不含这门课。" },
  { q: "安排会变吗？", a: "具体时间和安排以最终通知为准。" },
];

/** Every section opens the same way: a number, the heading, and at most one line. */
function SectionHead({ n, title, lead }: { n: string; title: string; lead?: string }) {
  return (
    <div className="vip-head">
      <span className="vip-head__n mono">{n}</span>
      <h2>{title}</h2>
      {lead && <p className="vip-lead">{lead}</p>}
    </div>
  );
}

/** One person from the posters: photo, name, what they have done, and (lecturers) the topic. */
function PersonRow({ person, topic, gives }: { person: Person; topic?: string; gives?: string }) {
  return (
    <li>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/class/${person.photo}.webp`} alt={person.name} width={320} height={320} loading="lazy" decoding="async" />
      <div>
        <h3>{person.name}</h3>
        {person.facts.map((fact) => <p key={fact}>{fact}</p>)}
        {topic && <p className="ip-people__topic"><span>分享主题：</span>{topic}</p>}
        {gives && <p>{gives}</p>}
      </div>
    </li>
  );
}

/** Line icons for the feature cards, drawn in currentColor. */
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    advisor: <><path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3z" /><path d="M9.5 20.5h5" /></>,
    list: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
    laptop: <><rect x="4" y="5" width="16" height="11" rx="1.5" /><path d="M2 19h20" /></>,
    tool: <path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z" />,
    handshake: <><path d="M3 11l4-4 4 2 3-2 4 1 3 3" /><path d="M7 13l3 3 2-1 2 2 3-3" /></>,
    people: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.5a5 5 0 0 1 5 5" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    gift: <><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M2 9h20M12 9v11M12 9c-2-4-6-4-6-1s6 1 6 1zM12 9c2-4 6-4 6-1s-6 1-6 1z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
    pin: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></>,
    camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/**
 * The paid class (`course.ts`): what it is, a short form, and — once signed
 * up — how to pay. Chinese only: the class is taught in Chinese.
 *
 * Large type and few fields on purpose: keep the form short and the type big.
 * WeChat login comes first; someone it recognises fills in two optional
 * questions and taps once — or taps "not me" to sign up someone else.
 */
export default async function ClassPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const c = getCopy("zh");

  const ref = looksLikeCourseRef(params.ref) ? params.ref : null;
  let order = ref ? await getCourseOrderByRef(ref).catch(() => null) : null;
  // Back from paying a refresher by card (2026-11-25): settle it now rather
  // than wait on Stripe's webhook, so the page already says it is paid.
  if (order && order.course === IP_COURSE.id && order.refresher && order.status === "pending" && order.stripe_session) {
    if (await settleIfPaid("class", order)) order = await getCourseOrderByRef(order.ref).catch(() => order);
  }
  // An order from an earlier class still opens on its own dates and amount.
  const course = order?.course === COURSE.id ? COURSE : order?.course === IP_COURSE_1115.id ? IP_COURSE_1115 : IP_COURSE;
  // Someone who has already taken a class pays only the refresher fee for this one.
  const refresher = course === IP_COURSE && Boolean(order?.refresher);
  const payLabel = refresher ? REFRESHER.payLabel : course.payLabel;
  // A refresher pays by card; the amount is worked out on Stripe's page only.
  const refresherByCard = refresher && stripeEnabled();

  let knownName: string | null = null;
  if (!order && params.other !== "1") {
    const account = await currentAccount();
    if (account) {
      try {
        const profile = await getSignupProfile(account.signupId);
        if (profile?.wechat) knownName = profile.name;
      } catch (error) {
        console.error("[class] could not read the recognised signup", error);
      }
    }
  }

  const loginHref = wechatLoginHref("/class", null);
  const error = params.err && Object.hasOwn(ERRORS, params.err) ? ERRORS[params.err] : null;
  const paymentInfo = process.env.COURSE_PAYMENT_INFO?.replace(/\\n/g, "\n").trim() ?? "";

  return (
    <div lang={c.htmlLang}>
      <SiteHeader lang="zh" copy={c} path="/class" />
      <main id="main">
        <section className="section">
          <div className="shell stack-8" style={{ maxWidth: "640px", fontSize: "1.05rem" }}>
            {order ? (
              // ── Signed up: how to pay ─────────────────────────────────
              <div className="stack-6">
                <div className="stack-3">
                  <span className="eyebrow">报名成功</span>
                  <h1>
                    {order.status === "cancelled"
                      ? "这条报名已取消"
                      : order.status === "waitlist"
                        ? "名额已满，你在候补名单上"
                        : order.status === "paid"
                          ? `${order.name}，欢迎加入！`
                          : order.claimed
                            ? `${order.name}，欢迎加入！`
                            : refresherByCard
                              ? "报上了，最后一步：付复训费"
                              : "报上了，最后一步：转账"}
                  </h1>
                </div>

                {order.status === "cancelled" ? (
                  <p className="body-lg">这条报名已经取消了，不用转账。想重新报名，回到报名页再填一次就行。</p>
                ) : order.status === "waitlist" ? (
                  <p className="body-lg">名额已经满了。有人退出，我们会按顺序微信联系你，先不用转账。</p>
                ) : order.status === "paid" ? (
                  <p className="body-lg">名额已确认，{course.dateLabel}见。</p>
                ) : order.claimed ? (
                  <div className="stack-6">
                    {params.done === "1" && <Celebration />}
                    <div className="tick" aria-hidden="true">✓</div>
                    <p className="body-lg" style={{ margin: 0 }}>
                      转账通知收到了。我们核对到账后，会在微信上联系你，拉你进学员群。
                    </p>
                    <p className="body-lg" style={{ margin: 0 }}>
                      很多老板听 AI 听了一年，你是真的动手的那一个。
                    </p>
                    <div className="card card--accent stack-2">
                      <h2 className="h3">{course.dateLabel}之前，你可以先做一件事</h2>
                      <p style={{ margin: 0 }}>
                        想一想：你希望通过内容，让什么样的客户找到你。那天我们就从这里开始。
                      </p>
                    </div>
                    <p className="body" style={{ margin: 0 }}>建议带上手机和笔记本电脑，充好电。</p>
                    <details>
                      <summary className="body-sm">再看一下转账信息</summary>
                      <div className="stack-2" style={{ marginTop: "var(--space-3)" }}>
                        <p style={{ margin: 0 }}>转账金额：{payLabel} · 转账备注：<strong className="mono">{order.ref}</strong></p>
                        {paymentInfo && <pre className="body" style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{paymentInfo}</pre>}
                      </div>
                    </details>
                  </div>
                ) : refresherByCard ? (
                  // Refresher (2026-11-25): card only, no figure on this site.
                  <>
                    <div className="card card--accent stack-3">
                      <p className="body-lg" style={{ margin: 0 }}>
                        <strong>{payLabel}</strong>
                      </p>
                      <p className="body" style={{ margin: 0 }}>你上过之前的课，这一期算复训，只付复训费。点下面的按钮刷卡，金额在付款页面自动算好。</p>
                    </div>
                    {params.error === "1" && (
                      <p className="alert" role="alert">付款页面没打开，请再点一次；还不行的话私信 James。</p>
                    )}
                    <form method="post" action="/api/pay/checkout">
                      <input type="hidden" name="ref" value={order.ref} />
                      <button className="btn btn--primary btn--block" type="submit" style={{ fontSize: "1.15rem" }}>
                        刷卡付复训费
                      </button>
                    </form>
                    {params.paid === "1" && (
                      <p className="body">刚付完的话，银行确认可能要几秒钟，刷新一下这个页面就好。</p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="card card--accent stack-3">
                      <p className="body-lg" style={{ margin: 0 }}>
                        转账金额：<strong>{payLabel}</strong>
                      </p>
                      {refresher && (
                        <p className="body" style={{ margin: 0 }}>你上过之前的课，这一期算复训，只付复训费。</p>
                      )}
                      <p className="body-lg" style={{ margin: 0 }}>
                        转账备注填：<strong className="mono" style={{ fontSize: "1.4rem" }}>{order.ref}</strong>
                      </p>
                      {paymentInfo ? (
                        <pre className="body" style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{paymentInfo}</pre>
                      ) : (
                        <p className="body" style={{ margin: 0 }}>
                          转账信息请私信 James 获取（<Link href="/#contact">微信二维码</Link>）。
                        </p>
                      )}
                    </div>
                    <form method="post" action="/api/course/claim">
                      <input type="hidden" name="ref" value={order.ref} />
                      <button className="btn btn--primary btn--block" type="submit" style={{ fontSize: "1.15rem" }}>
                        我已经转账了
                      </button>
                    </form>
                    <p className="body">
                      转完点上面的按钮，再把截图发给 James 的微信（<Link href="/#contact">James 的微信二维码在这里</Link>），我们核对后会把你拉进学员群。这个页面可以截图保存，备注编号别填错。
                    </p>
                    {course === IP_COURSE && !refresher && (
                      <p className="body">11 月 5 日前办的共创会员、还没上过课的不用转账：私信 James，他在后台帮你确认。</p>
                    )}
                  </>
                )}

                <p className="body">
                  时间：{course.dateLabel}，{order.attend === "online" ? IP_COURSE.onlineTimeLabel : course.timeLabel}
                  <br />
                  {order.attend === "online"
                    ? "上课方式：线上，怎么进课堂，开课前在学员群里通知"
                    : `地点：${course.placeLabel}`}
                </p>
              </div>
            ) : (
              // ── Not signed up yet ─────────────────────────────────────
              // Phone first (2026-10-19 redesign): one narrow column, every
              // section the same shape — number, heading, one line, content —
              // with the same space between them. No cards inside cards.
              <>
                <header className="vip-hero ip-hero">
                  <span className="eyebrow">短视频内容变现专场</span>
                  <h1 className="ip-hero__title">澳洲 AI<br />实战营</h1>
                  <p className="ip-hero__tag">别再只学概念，教你直接做视频、做内容</p>
                  <p className="vip-lead">借助 AI 工具搞定短视频内容，打通澳洲本地流量。</p>
                  <div className="vip-offer">
                    <p className="vip-offer__price">AUD $699 + GST</p>
                    <p className="vip-offer__eq">线上线下都能学，同价，灵活由你</p>
                    <ul className="vip-offer__facts">
                      <li><Icon name="calendar" />2026 年 12 月 13 日（周日）· 悉尼</li>
                      <li><Icon name="calendar" />09:30–17:00（09:00 签到）</li>
                      <li><Icon name="pin" />唐宴 King Dynasty · Moore Park</li>
                      <li><Icon name="gift" />含午餐 · 老学员 3 次复训机会</li>
                    </ul>
                    <a className="btn btn--primary btn--block" href="#class-signup">报名</a>
                    <p className="vip-offer__left">上过之前课程的同学算复训，付课程学费 ×10% + GST</p>
                  </div>
                </header>

                <figure className="stack-2" style={{ margin: 0 }}>
                  <SceneImage id="class-1" alt="上一期课程现场，教室坐满" eager />
                  <figcaption className="hint">{CLASS_SCENES[0].zh}（现场照片转绘，人物的脸都换掉了）</figcaption>
                </figure>

                <section className="vip-section">
                  <SectionHead n="01" title="三位讲师 · 分享主题" />
                  <ul className="ip-people">
                    {LECTURERS.map((person) => (
                      <PersonRow key={person.name} person={person} topic={person.topic} gives={person.gives} />
                    ))}
                  </ul>
                </section>

                <section className="vip-section">
                  <SectionHead n="02" title="这节课你能学到什么" />
                  <ul className="vip-features">
                    {MODULES.map((item) => (
                      <li key={item.title}>
                        <span className="vip-features__icon"><Icon name={item.icon} /></span>
                        <div>
                          <h3>{item.title}</h3>
                          <p>{item.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="vip-section">
                  <SectionHead n="03" title="当天安排" lead="2026 年 12 月 13 日（周日）09:30–17:00 · 悉尼 Moore Park" />
                  <ol className="ip-schedule">
                    {SCHEDULE.map((row) => (
                      <li key={row.time}>
                        <span className="ip-schedule__time">{row.time}</span>
                        <span className="ip-schedule__what">{row.what}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="body-lg" style={{ margin: 0 }}><strong>一桌一位导师 · 学员自选导师</strong></p>
                  <p className="vip-note">具体时间和安排以最终通知为准。</p>
                </section>

                <section className="vip-section">
                  <SectionHead n="04" title="课程陪跑支持" lead="全程助教陪跑，不是上完课就结束。" />
                  <ul className="ip-support">
                    {SUPPORT.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <h3 className="h3" style={{ margin: 0 }}>全程跟进的助教团队</h3>
                  <ul className="ip-people ip-people--small">
                    {ASSISTANTS.map((person) => <PersonRow key={person.name} person={person} />)}
                  </ul>
                </section>

                <section className="vip-section">
                  <SectionHead n="05" title="老学员复训" lead="上完这一期就是老学员，之后还能回来复训。" />
                  <ul className="vip-features">
                    {REFRESH.map((item) => (
                      <li key={item.text}>
                        <span className="vip-features__icon"><Icon name={item.icon} /></span>
                        <div>
                          <h3>{item.text}</h3>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="vip-section">
                  <SectionHead n="06" title="上课地点" lead="公共交通便利，方便停车。" />
                  <p className="body-lg" style={{ margin: 0 }}>
                    <strong>唐宴 King Dynasty</strong>
                    <br />
                    Level 1, Building 215, 51-125 Lang Rd, Moore Park NSW 2021
                  </p>
                </section>

                <section className="vip-section">
                  <SectionHead n="07" title="每周都在的线下圈子" lead="10 月 25 日和 11 月 15 日两期的现场，照片转绘，人物的脸都换掉了。" />
                  <div className="scene-strip" role="region" aria-label="上一期课程现场" tabIndex={0}>
                    {CLASS_SCENES.slice(1).map((scene) => (
                      <figure key={scene.id}>
                        <SceneImage id={scene.id} alt="" sizes="(min-width: 720px) 330px, 85vw" />
                        <figcaption className="hint">{scene.zh}</figcaption>
                      </figure>
                    ))}
                    {/* The 15 November class (2026-12-04), redrawn like the rest. */}
                    {CLASS_1115_PHOTOS.map((photo) => (
                      <figure key={photo.src}>
                        <picture>
                          <source type="image/avif" srcSet={img(`${photo.src}-800.avif`)} />
                          <img className="scene-img" src={img(`${photo.src}-800.jpg`)} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                        </picture>
                        <figcaption className="hint">11 月 15 日</figcaption>
                      </figure>
                    ))}
                  </div>
                  <dl className="vip-stats">
                    <div><dt>已办周四聚会</dt><dd>11 场</dd></div>
                    <div><dt>每场到场</dt><dd>40–70 人</dd></div>
                  </dl>
                  <p className="vip-note">截至 10 月。</p>
                </section>

                <section className="vip-section">
                  <SectionHead n="08" title="常见问题" />
                  <div className="vip-faq">
                    {FAQ.map((item) => (
                      <details key={item.q}>
                        <summary>{item.q}</summary>
                        <p>{item.a}</p>
                      </details>
                    ))}
                  </div>
                </section>

                {/* Phones: the price and the way in, always one tap away. */}
                <StickyCta href="#class-signup" label="AUD $699 + GST" cta="报名" />

                <div className="card card--accent stack-6 vip-signup" id="class-signup">
                <h2>报名</h2>
                <p className="body-lg"><strong>锁定名额 · 开启你的 AI 短视频实战</strong></p>
                <p className="body-lg">
                  时间：{IP_COURSE.dateLabel}，{IP_COURSE.timeLabel}
                  <br />
                  地点：{IP_COURSE.placeLabel}
                  <br />
                  费用：{IP_COURSE.priceLabel} + GST（线上和现场同价，现场含午餐），银行转账
                  <br />
                  上过之前课程的同学算复训，付{REFRESHER.priceLabel}（刷卡，金额付款时自动计算）；11 月 5 日前办的共创会员、还没上过课的免费
                  <br />
                  席位有限，报满即止
                </p>

                {error && <p className="alert" role="alert">{error}</p>}

                <p className="body" style={{ color: "var(--fg3)" }}>
                  已经报过名、找不到转账信息了？用同一个微信号再填一次，会显示你原来那条。
                </p>

                <form method="post" action="/api/course" className="stack-6">
                  {knownName ? (
                    <div className="stack-2">
                      <input type="hidden" name="self" value="1" />
                      <p className="body-lg" style={{ margin: 0 }}>
                        ✓ 已认出你：<strong>{knownName}</strong>，名字和微信号不用再填。
                      </p>
                      <a className="body" href="/class?other=1">不是我？帮别人报名点这里</a>
                    </div>
                  ) : (
                    <>
                      {loginHref && (
                        <div className="stack-3">
                          <a className="btn btn--wechat btn--block" href={loginHref}>
                            <WeChatMark />
                            报过周四局？用微信登录，不用再填
                          </a>
                          <p className="or-divider" style={{ margin: 0 }}>或者直接填写</p>
                        </div>
                      )}
                      <div>
                        <label className="label" htmlFor="class-name">名字</label>
                        <input className="field" id="class-name" name="name" required autoComplete="name" maxLength={60} />
                      </div>
                      <div>
                        <label className="label" htmlFor="class-wechat">微信号（或手机号）</label>
                        <input className="field" id="class-wechat" name="wechat" required autoCapitalize="off" autoCorrect="off" maxLength={60} />
                        <p className="hint">微信号在：微信 → 我 → 头像右边「微信号：」后面那串，不是昵称。不知道的话填手机号也行。</p>
                      </div>
                    </>
                  )}

                  {/* No default: someone coming back to find their transfer details
                      must not be switched from online to the room unasked. */}
                  <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                    <legend className="label">怎么上课？（同价）</legend>
                    <div className="choice-group">
                      <label className="choice">
                        <input type="radio" name="attend" value="venue" required />
                        <span>到现场</span>
                      </label>
                      <label className="choice">
                        <input type="radio" name="attend" value="online" required />
                        <span>线上</span>
                      </label>
                    </div>
                  </fieldset>

                  <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                    <legend className="label">最想让 AI 帮你哪一块？（选填，可多选）</legend>
                    <div className="choice-group">
                      {BIZ_FOCUS_OPTIONS.map((option) => (
                        <label className="choice" key={option.value}>
                          <input type="checkbox" name="biz_focus" value={option.value} />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <label className="label" htmlFor="class-industry">你在哪个行业？（选填）</label>
                    <select className="field" id="class-industry" name="industry" defaultValue="">
                      <option value="">（跳过）</option>
                      {INDUSTRY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label" htmlFor="class-note">你最想用内容解决什么问题？（选填）</label>
                    <textarea className="field" id="class-note" name="note" maxLength={500} placeholder="比如：想让更多本地客户找到我；不知道自己该怎么定位" />
                    <p className="hint">写得越具体，课上越能对着你的事讲。</p>
                  </div>

                  <div>
                    <button className="btn btn--primary btn--block" type="submit" style={{ fontSize: "1.15rem" }}>
                      报名，看转账信息
                    </button>
                  </div>
                </form>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <SiteFooter lang="zh" copy={c} />
    </div>
  );
}
