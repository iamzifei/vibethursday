/**
 * All user-facing copy, in both written languages.
 *
 * The community starts Chinese-first and goes bilingual once it outgrows a
 * single table, so Chinese is the default and English is a peer translation
 * rather than an afterthought. Keeping both in one shaped object means the
 * page components never branch on language — they just read `getCopy(lang)`.
 *
 * There is a third language on the site and it is deliberately not a third
 * block here: Traditional Chinese is derived from the Simplified copy by
 * `getCopy` at the bottom of this file.
 */

// Relative, not "@/": `pnpm test` loads this file through Node's type
// stripper, which does not read tsconfig's path aliases.
import { deepTranslate } from "./traditional.ts";

// The language primitives live in a leaf module so that client components can
// read them without dragging this file — and the Traditional converter it
// imports — into the browser. Re-exported so every existing import still works.
export { LANGS, LANG_LABEL, LANG_NAME, LANG_PARAM, resolveLang, type Lang } from "./lang.ts";
import type { Lang } from "./lang.ts";
// The venue and Thursday hours, shared with the structured data and the group bot.
import { THURSDAY_HOURS, THURSDAY_TIME_ZH, VENUE, VENUE_MAPS_URL, VENUE_SHORT_ADDRESS } from "./venue.ts";
// The online Tuesday's hours and how to get in; only TUESDAY_ONLINE, never the
// room address in the same module (tests/tuesday-venue.test.mts).
import { TUESDAY_ONLINE } from "./tuesday-venue.ts";

export const copy = {
  zh: {
    htmlLang: "zh-CN",
    meta: {
      // The English tail is there for the search phrase people actually type
      // ("sydney ai meetup"); the Chinese half is what the room calls it.
      // 2026-11-02：长尾词「悉尼最火的华人 AI 线下聚会」，给搜索和 AI 引用，也是造势
      // （James 定，用作品牌口号，不需要数据佐证）。「一场没停过」2026-12-03 去掉：有暂停的周四（James 定）。
      title: "Vibe Thursday · 悉尼最火的华人 AI 线下聚会 · 每周四上午 · Sydney AI Meetup",
      description:
        "悉尼最火的华人 AI 线下聚会，2026 年 8 月起每周四上午 10:30 在悉尼。一群在做东西的人围一张桌子，聊各自在用 AI 干什么、卡在哪。想给大家看点东西可以，只来听也完全没问题。",
    },

    nav: {
      brand: "Vibe Thursday",
      // "报名周四", not just "报名" (2026-11-02): on /class, /join and /tuesday a
      // bare "sign up" read as signing up for that page.
      cta: "报名周四",
      ctaTuesday: "报名周二",
      ctaTickets: "买票",
      my: "我的",
      members: "成员",
      wharf: "码头",
      works: "作品",
      play: "游戏",
      sessions: "场次",
      blog: "博客",
      class: "课程",
      tuesday: "周二",
      member: "会员",
      guide: "社区攻略",
      // Group headings (2026-11-02): "社区" is the bar's dropdown and a heading
      // in the phone menu; all three head the footer's columns.
      groupEvents: "活动",
      groupCommunity: "社区",
      groupMore: "更多",
      about: "这是什么",
      schedule: "流程",
      support: "开销",
      // Label for the phone menu button and for the two <nav> landmarks, which
      // is all a screen reader gets — the button itself is an icon.
      menu: "菜单",
      // The footer's own label, so two navs are not both "菜单" to a screen reader.
      siteMap: "网站地图",
      // The skip link. Hidden until it has focus; the first stop on the page.
      skip: "跳到正文",
      // Names the 简/繁/EN group for a screen reader.
      language: "语言",
    },

    hero: {
      eyebrow: "SYDNEY · EVERY THURSDAY",
      title: "Vibe Thursday",
      subtitle: "悉尼最火的华人 AI 线下聚会 · 每周四上午",
      lede: "一群在做东西的人围一张桌子喝咖啡，聊各自在用 AI 干什么、卡在哪。有东西随时拿出来，只想听也完全没问题。",
      facts: [
        { label: "时间", value: `每周四 ${THURSDAY_TIME_ZH}`, href: null, linkLabel: null },
        // Fixed for the next few sessions, so the address belongs on the
        // first screen rather than in a message the day before.
        {
          label: "地点",
          value: `${VENUE.name} · ${VENUE.addressLocality}`,
          href: VENUE_MAPS_URL,
          linkLabel: `${VENUE_SHORT_ADDRESS} →`,
        },
        // This card is already asking "what does it cost", so it is the one
        // place the cost page can be linked without adding any weight to the
        // ask itself — maximum exposure, unchanged centre of gravity.
        {
          label: "费用",
          value: "12 月 10 日免费，店里点杯喝的就行",
          href: "/support",
          linkLabel: "这活动本身的开销 →",
        },
      ],
      nextPrefix: "下一场 ",
      // Shown while LAST_OPEN_THURSDAY (sessions.ts) is set.
      breakNote: "12 月 10 日是今年最后一场，免费。12 月 15 日到 2 月 15 日暂停。2027 年 2 月 18 日恢复，改成小桌 coffee chat，39 澳元，含一杯喝的和一份点心，场地暂定达令港 Vogue Cafe。",
      ticketCta: "买 2 月 18 日起的票 →",
      capacityFull: "下一场的 40 个座位已满，再报名会进候补——没报上的请优先选下一场",
      // 群公告里只放 /go。首屏也给它一个入口，从网站进来的人找得到同一个地方。
      goLink: "本周要做的事都在这里：vibethursday.com/go →",
      cta: "报名下一场",
      // The bar pinned to the bottom of the page (2026-11-02).
      stickyLabel: "每周四上午 · 免费",
      sceneAlt: "周四上午的现场：长桌坐满，电脑都打开着（现场照片转绘，人物已替换）",
      // Paper & Ink headline (2026-12-04): the fact, then the ink line.
      titleLine: "Vibe Thursday 疯狂星期四",
      inkLine: "悉尼华人的 AI 局，每周四上午。",
      ledePre: "一群做生意、做东西的人，",
      ledeMark: "喝着咖啡聊 AI 在生意里怎么用",
      ledePost: "。只想听也完全没问题。",
      ticketButton: "2 月 18 日起买票",
    },

    // Home page, 2026-12-04: pictures of the room and three public numbers.
    live: {
      eyebrow: "01 现场",
      titleLine: "每一场都留了几张。",
      inkLine: "人物的脸都换成了手绘。",
      stats: { sessions: "办过的周四", cards: "张成员名片", questions: "个码头上的问题" },
    },

    // Home page, shown in place of the sign-up form once no free Thursday is
    // left (2026-12-04). Every line is decided (James 2026-12-03).
    tickets: {
      eyebrow: "报名",
      titleLine: "2 月 18 日起，每周四买票来。",
      inkLine: "一张票，一杯喝的，一份点心。",
      points: [
        { title: "39 澳元", body: "含一杯喝的和一份点心。时间和地点以购票页为准。" },
        { title: "只要邮箱", body: "在购票网站买，填邮箱就行，不用注册。" },
        { title: "能退能转", body: "活动前 7 天全额退；7 天内可以转给别人。" },
      ],
      refundLink: "退款规则",
      stickyLabel: "2 月 18 日起每周四",
    },

    // Home page, 2026-12-04: what a morning gives you, each true of how a
    // Thursday runs today (社群规则 v12). [[x]] / ~~x~~ are keyword markers
    // (lib/keywords.ts): a highlighter brushes in, the old way is struck.
    value: {
      eyebrow: "02 AI 能帮上什么",
      titleLine: "不用~~自己摸索~~，",
      inkLine: "看同行用 AI 在生意里[[帮上了什么]]。",
      // The Thursday format, folded under the heading (2026 plan: one theme
      // per Thursday, cut by a shared problem).
      lede: "每周四一个主题，围着大家共同的难处聊。两三位成员讲自己真实的用法：什么场景、做成了什么；轮到你时说一句你做哪一行，带着问题来。",
      // The three most common needs among people who signed up (获客, 省人省时间,
      // 做出来卖不出去), each a kind of Thursday theme.
      items: [
        { title: "用 AI [[多找客户]]", body: "内容没时间做，广告越来越贵，客户来问了回得慢。看别人用 AI 把哪一步接了过去。", scene: "scene-3" },
        { title: "用 AI [[省人省时间]]", body: "报价、表格、文书、客服里那些重复的活：哪些今天就能交给 AI，哪些还不行。", scene: "scene-4" },
        { title: "做出来，还要[[卖出去]]", body: "用 AI 做出了 App 或小工具，下一步是第一批用户。听做过的人讲真实的路。", scene: "scene-2" },
      ],
    },

    // Home page, right after the first picture (2026-11-02 simplification).
    // One main way in and two side ones, chosen from the sign-up data: 85% of
    // the people who ever signed up came for Thursday and most came once, so
    // Thursday is the default and is the only card styled as the primary.
    paths: {
      eyebrow: "03 四种来法",
      title: "你是哪一种？",
      items: [
        {
          key: "thursday",
          tag: "第一次来选这个",
          title: "先来周四坐坐",
          body: "周四上午，12 月 10 日这场免费，2 月起买票。喝杯咖啡，听大家聊在用 AI 做什么。不用上台，轮到你时说一句做哪一行就行。",
          cta: "报名周四",
          href: "#signup",
          scene: "scene-3",
        },
        {
          key: "tuesday",
          tag: "",
          title: "看 James 用 AI 做产品",
          body: "每周二上午线上，看 James 用 AI 现场做一个真实的产品，也讲哪些产品能赚钱。共创会员参加。",
          cta: "看周二",
          href: "/tuesday",
          scene: "scene-5",
        },
        {
          key: "class",
          tag: "",
          title: "想系统学一遍",
          body: "澳洲 AI 实战营，12 月 13 日（周日）一整天，直接做视频、做内容。",
          cta: "看课程",
          href: "/class",
          scene: "class-1",
        },
        // 2026-11-19: the fourth way in. The other three are all "come and
        // learn"; a business owner who wants a result had nowhere to go but a
        // line in the footer. A short form, so the organiser knows their line
        // of work and can follow up on WeChat with what owners in that trade do.
        {
          key: "boss",
          tag: "",
          title: "我是老板",
          body: "想知道 AI 在你这一行先做哪件事。留个行业和最想让 AI 帮的一件事，James 告诉你同行在怎么用；想先单独聊也可以。",
          cta: "留个行业",
          href: "/boss",
          scene: "scene-4",
        },
      ],
    },

    // Three steps instead of the old "what this is", "who it is for" and the
    // six-slot run of show; the full run of show and the rules are folded below.
    howto: {
      eyebrow: "04 第一次来怎么走",
      title: "三步，不用准备任何东西。",
      steps: [
        { title: "报个名", body: "只要名字和微信号，一分钟填完。报名只是为了知道订几个位子。" },
        { title: "周四上午到场", body: "10:30 开门，在吧台点一杯喝的，打开 vibethursday.com/go 签到。" },
        { title: "坐下来听、随便问", body: "10:45 开始，12:00 结束。轮到你时说一句你做哪一行，其余时间听、随便问。" },
      ],
      scheduleFold: "看完整流程",
      rulesFold: "五条规矩",
    },


    who: {
      eyebrow: "谁适合来",
      title: "只要你真的在用 AI 做点什么，或者真的想开始。",
      groups: [
        // 2026-11-08: Thursday is about how AI is used in each industry, so the
        // people who run a business or work in one now come first.
        "想用 AI 带客户、省人手的老板：餐饮、地产、电商、外贸，哪一行都行",
        // 首场实际来得最多、聊得最深的一类人，之前这张单子上没有。
        "律师、会计、政府补贴与合规、市场——服务这些行业的，或者在用 AI 改造它们的",
        "带团队、想把 AI 落到流程里的中层",
        "公司里的工程师、产品、设计、运营",
        "独立开发者",
        "AI 初创公司的创始人和团队",
        "做 AI 内容的：自媒体、公众号、播客、短视频",
        "自由职业 / 数字游民",
      ],
      note: "「做东西」不限于软件——一条内容流水线、一个自动化工作流、一套提示词、一个投放打法，都算。不用等做完，也不用做得好。",
    },

    schedule: {
      eyebrow: "流程",
      // Kept coarse on purpose: the detailed timings change week to week and
      // the room does not always run them the same way. Only the doors, the
      // start and the hard noon finish are promises.
      title: "大致是这样走。",
      slots: [
        {
          time: "10:30",
          title: "开门 · 点单 · 签到",
          note: "进门先在吧台点单、付钱，打开 vibethursday.com/go 签到，随便坐。场地 10:30 才开门，不用来更早。",
        },
        {
          time: "10:45",
          title: "每人一句：你做哪一行",
          note: "轮一圈，每人十几秒：你做哪一行，手上最费时间的是哪件事。说完一圈，屋里有哪些行业大家就都知道了。",
        },
        {
          time: "11:00 左右",
          title: "各行各业的真实用法",
          note: "每周一个主题，请一两位成员讲自己那一行怎么用 AI：省了多少、哪些试过不行。剩下的时间留给提问和认识同行。",
        },
        {
          time: "12:00",
          title: "收尾 · 打个分",
          note: "散场前扫码，花 30 秒打个分。12 点准时结束。",
        },
      ],
    },

    gallery: {
      eyebrow: "现场",
      title: "每一场都留了几张。",
      lede: "这里的照片都转绘过，人物的脸都换掉了。这里是最近一场，点开看那天的全部照片；之前每一场都在下面的完整记录里。",
      archiveCta: "每一场的完整记录",
      // 新增一场：往下面加一条即可，页面按 date 倒序排、最新的默认展开。
      sessions: [
        {
          date: "2026-08-06",
          title: "第一场",
          note: "报名二十六个，到场十八九个，从独立开发者到律师、会计、企业主都有。",
          photos: [
            { src: "/photos/session-01-1", alt: "首场现场，一张长桌坐满了人", width: 1200, height: 900 },
            { src: "/photos/session-01-2", alt: "临着达令港的一侧，有人在讲自己在做的东西", width: 1200, height: 900 },
            { src: "/photos/session-01-3", alt: "另一个角度的现场", width: 1200, height: 900 },
            { src: "/photos/session-01-4", alt: "开场之前的场地", width: 1200, height: 900 },
          ],
        },
        {
          date: "2026-08-13",
          title: "第二场",
          note: "报名三十五个，到场三十来个。散场之后大家在楼下又聊了一个多小时，留下吃饭的聊到下午。",
          photos: [
            { src: "/photos/session-02-1", alt: "开场之前的场地，长桌沿着落地窗摆开，窗外是达令港", width: 1600, height: 900 },
            { src: "/photos/session-02-2", alt: "第二场现场，三十来个人围着长桌，靠窗一整排", width: 1600, height: 903 },
            { src: "/photos/session-02-3", alt: "桌上的果盘，一整排人沿着长桌坐开", width: 978, height: 1304 },
            { src: "/photos/session-02-4", alt: "桌上的咖啡、可颂和一支白玫瑰", width: 1200, height: 1600 },
          ],
        },
        {
          date: "2026-08-20",
          title: "第三场",
          note: "报名二十一个，到场二十出头。这一场分了四张桌子——增长与商业、To B、To C、AI 实操，进门自己挑一桌坐下，想去的那桌坐满了就换一桌。",
          photos: [
            { src: "/photos/session-03-1", alt: "桌上的果盘、面包和一支白玫瑰，背景里有人在聊天", width: 1448, height: 1086 },
            { src: "/photos/session-03-2", alt: "第三场现场，长桌两侧坐满了人，尽头有人站着讲话", width: 1600, height: 900 },
            { src: "/photos/session-03-3", alt: "另一个角度的长桌，窗外是达令港", width: 1600, height: 900 },
            { src: "/photos/session-03-4", alt: "从长桌另一头看过去，一整排人沿着窗坐开", width: 1600, height: 900 },
            { src: "/photos/session-03-5", alt: "长桌尽头，两个人站在吧台边上说话", width: 1600, height: 900 },
            { src: "/photos/session-03-6", alt: "散场前后，有人还坐着聊，有人站在吧台边上", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-08-27",
          title: "第四场",
          note: "报名二十个，到场十八个。开场三个人讲了自己在做的东西——一个是做了几个 App、卡在增长，一个把自己的 agency 换成了一批 agent。之后分四桌，散场后十五个人一起去吃了午饭。",
          photos: [
            { src: "/photos/session-04-1", alt: "十点半前后，人陆续进来，背景是还没坐满的桌子", width: 1600, height: 900 },
            { src: "/photos/session-04-2", alt: "长桌沿着落地窗摆开，窗外是达令港，有人已经在角落聊上了", width: 1600, height: 900 },
            { src: "/photos/session-04-3", alt: "另一个角度的同一片场地，靠窗一排陆续坐下", width: 1600, height: 900 },
            { src: "/photos/session-04-4", alt: "角落的卡座，几个人围着一台笔记本", width: 1600, height: 900 },
            { src: "/photos/session-04-5", alt: "开场前站着聊的一群人，旁边桌上摊着两台电脑", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-09-03",
          title: "第五场",
          note: "报名二十二个。开场讲的是自媒体运营——内容怎么做成能持续带人进来的东西。之后各桌自己聊到十二点。",
          photos: [
            { src: "/photos/session-05-1", alt: "十点一刻，先到的人已经在靠窗那几张小桌坐下，窗外是达令港", width: 1600, height: 900 },
            { src: "/photos/session-05-2", alt: "从帘子这一侧看过去，两张桌子各坐了几个人，落地窗外是水", width: 1600, height: 900 },
            { src: "/photos/session-05-3", alt: "十点半前后，靠窗几桌都坐上了人，有人站在窗边讲话", width: 1600, height: 900 },
            { src: "/photos/session-05-4", alt: "另一个角度的同一片场地，桌子沿着落地窗一路排开", width: 1600, height: 900 },
            { src: "/photos/session-05-5", alt: "从柱子后面看过去，几张小桌都坐满了", width: 1600, height: 900 },
            { src: "/photos/session-05-6", alt: "靠窗一排小桌，桌上摆着咖啡杯和水杯", width: 1600, height: 900 },
            { src: "/photos/session-05-7", alt: "有人站在桌边说话，其余人围坐着听", width: 1600, height: 900 },
            { src: "/photos/session-05-8", alt: "十一点，几张桌子各自聊开，窗外是达令港", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-09-10",
          title: "第六场",
          note: "报名十九个，照片里数下来二十出头。这一场换了个结构：先是两个人做 Demo——一个面向房产中介的地图应用，一个讲用 AI 剪自媒体视频的经验；接着是全场一起答的 Q&A，那天的题是：AI 时代，普通人该把一项技能钻得更深，还是横着多学几样；最后半小时留给大家认识人。",
          photos: [
            { src: "/photos/session-06-1", alt: "靠窗的长桌坐满了人，窗外是达令港", width: 1600, height: 2133 },
            { src: "/photos/session-06-2", alt: "从长桌另一头看过去，一整排人沿着落地窗坐开", width: 1600, height: 2133 },
            { src: "/photos/session-06-3", alt: "长桌从近处看过去，尽头是吧台的酒架", width: 1600, height: 2133 },
            { src: "/photos/session-06-4", alt: "长桌的另一个角度，柱子和落地窗，有人在说话", width: 1600, height: 2133 },
            { src: "/photos/session-06-5", alt: "吧台前站着聊的几个人", width: 1600, height: 2133 },
            { src: "/photos/session-06-6", alt: "靠窗的小桌，几个人围坐着，窗外是水", width: 1600, height: 2133 },
            { src: "/photos/session-06-7", alt: "吧台边站着聊天的几个人，酒架在头顶", width: 1600, height: 2133 },
            { src: "/photos/session-06-8", alt: "散场后一群人走在外面，身后是玻璃幕墙的大楼", width: 1600, height: 2133 },
            { src: "/photos/session-06-9", alt: "同一群人走在路上，去吃午饭", width: 1600, height: 2133 },
            { src: "/photos/session-06-10", alt: "一张小桌上三个人，其中一个正比划着说话", width: 1600, height: 2133 },
          ],
        },
        {
          date: "2026-09-17",
          title: "第七场",
          note: "搬到 Chatswood 之后的第一场，玻璃房，头顶是藤，窗外是街。报名二十个，到场十七个左右。这一场是三个分享接一场 Q&A：一个做 GEO 的团队讲 AI 搜索时代只剩三五个推荐位，长尾流量没有了；一个做 AI 创业的讲 FDE，讲怎么用几百到几千刀的小项目一点点换来客户的信任；一位研究者讲企业里几百个 agent 该怎么管，这件事眼下谁都没有答案。Q&A 的三个问题：没有技术背景的人怎么进 AI；老板自己都会用 AI 了，为什么还要付钱请人做；一门连数字化都还没做的线下生意，从哪一步开始。",
          photos: [
            { src: "/photos/session-07-1", alt: "玻璃房里的长桌，头顶挂着藤，桌上是电脑、菜单和咖啡", width: 1600, height: 900 },
            { src: "/photos/session-07-2", alt: "从长桌另一头看过去，一排人沿着木头长凳坐开，窗外是街", width: 1600, height: 900 },
            { src: "/photos/session-07-3", alt: "有人站在桌边讲，其他人坐着听，玻璃墙外是对面的楼", width: 1600, height: 900 },
            { src: "/photos/session-07-4", alt: "靠玻璃墙的长凳上坐了一排人，窗外是龙舌兰", width: 1600, height: 900 },
            { src: "/photos/session-07-5", alt: "一个人站起来讲话，全桌的人都转过去看她", width: 1600, height: 900 },
            { src: "/photos/session-07-6", alt: "角落的小桌，四个人围着一台电脑聊", width: 1600, height: 900 },
          ],
        },
        {
          // ⚠️ Written from the recording's transcript under its own compliance
          // notes: nobody named, no client named, no third party's business or
          // numbers retold — each talk is kept at the level of the mechanism it
          // was about. The one number is the site's own check-in count.
          // Kept above `date:` — scripts/session-poster.mjs reads date, title and
          // note as three consecutive lines, and a comment between them hides the
          // session from it.
          date: "2026-09-24",
          title: "第八场",
          note: "主题是「AI + 获客」。两个分享接一场长 Q&A，最后一轮自我介绍：一位帮老板做建站和流程落地的，讲高客单的服务为什么只能靠长时间的沟通来接客，以及平台自带的 AI 投放为什么天然和广告主不站在一边；一位学生创业者讲面向个人、政府、企业三种客户，获客的打法差在哪，以及在一家机构里先找到那个愿意替你说话的人。Q&A 从 AI 投放该拿多大权限、小公司怎么从零起步做 GEO，一路聊到批量生成文章的风险、在社区里用 AI 写帖为什么会翻车、给政府做生意为什么要等那么久。最长的一段讨论从「复刻一个双边平台还行不行」开始，落在澳洲的技工身上：他们不缺客户，缺的是交付，活早就排满了。自我介绍里有一位，是当天早上问 ChatGPT「今天悉尼有什么 AI 活动」被推荐过来的。",
          photos: [
            { src: "/photos/session-08-1", alt: "玻璃房的全景，头顶是藤，长桌两边坐满了人，前景是一张圆木桌", width: 1600, height: 1200 },
            { src: "/photos/session-08-2", alt: "靠玻璃墙的长凳上坐了一排人，窗外是街和龙舌兰，前面的桌上放着一个背包", width: 1600, height: 900 },
            { src: "/photos/session-08-3", alt: "竖着拍的一张：头顶的藤和灯串，一个人站在屋子中间讲，周围的人坐着听", width: 1600, height: 2133 },
            { src: "/photos/session-08-4", alt: "有人站在吧台那头讲，桌边的人转过去听，其中一位面前开着电脑", width: 1600, height: 900 },
            { src: "/photos/session-08-5", alt: "问答的时候，对面有人站起来讲，一桌人拿着杯子转过去看，窗外一片绿", width: 1600, height: 900 },
            { src: "/photos/session-08-6", alt: "从另一个角落看整间屋子：左边长凳上有人低头看手机，高脚凳和圆桌在前面", width: 1600, height: 1200 },
          ],
        },
        {
          date: "2026-11-05",
          title: "第十四场",
          note: "主题是「AI 员工：让 AI 替你干一个岗位」。两个分享，接一段演示和一场 Q&A：一位做外包生意的，讲把客户来信交给 AI 助理，回信先起草、会议自动约、答应客户的时间到了自动提醒，人只管核实和拍板；一位做拼写练习 App 的，讲用 AI 跑短视频，从找选题、写脚本、配音、合成到两个 AI 轮流审片，到点自动发五个平台，人只在两个节点说行或不行，踩过的坑是机器太快、硬塞产品和套模板。之后的演示，一段是拿一支爆款 MV 当模板，让 AI 换一座城市重做一版；一段是当天现场拍的照片，人还没散，就已经被剪成了活动短视频。Q&A 从服务怎么变成产品、AI 出片为什么要「抽卡」，聊到做的东西会不会被下一代 AI 取代、怎么不被同行干死，最后落在用 AI 投广告：素材、测试、复盘都能交出去，但要给它时间，也要给它预算。",
          photos: [
            { src: "/photos/session-09-1", alt: "玻璃房里，头顶是藤，长桌两边坐满了人，前面一排彩色高脚凳", width: 1600, height: 1200 },
            { src: "/photos/session-09-2", alt: "从角落的圆木桌看过去，整间屋子都坐满了，吧台在最里面", width: 1600, height: 1200 },
            { src: "/photos/session-09-3", alt: "分享的人站在吧台边，拿着话筒讲", width: 1536, height: 2048 },
            { src: "/photos/session-09-4", alt: "有人站在电视旁边讲，屏幕上是他的流程，前面的高脚凳上放着一台电脑", width: 1536, height: 2048 },
            { src: "/photos/session-09-5", alt: "问答的时候，一排人坐在高脚凳上，其中一位拿着话筒在说", width: 1536, height: 2048 },
          ],
        },
      ],
      photoCount: (n: number) => `${n} 张`,
    },






    rules: {
      eyebrow: "几条规矩",
      title: "就这五条。",
      // 2026-11-01：以 /guide「八条约定」为准，这里放最要紧的五条，全文链过去。
      items: [
        "12 月 10 日这场免费，报名只是为了估人数，到了在店里点一份喝的或吃的。2027 年 2 月 18 日起要买票，票里含一杯喝的和一份点心。",
        "时间雷打不动，每周四上午同一时段。12 月 10 日在 Chatswood 的 The Avenue，Chatswood 火车站出来就到。2027 年 2 月 18 日起的收费场，场地暂定达令港 Vogue Cafe，以购票页为准；换场地的话购票的人都会收到邮件。",
        "讲真做过的。做成了讲结果，没做成讲卡在哪。上去分享永远是可选的，只来听的人一样欢迎。",
        "台上不卖东西。讲做法，不打广告，不拉人报课。只来收名单、抓人、拉客的，会被请出去。",
        "听到的留在屋里。别人讲到的客户名字、生意数字，不往外传。",
      ],
      more: "全部八条约定 →",
    },

    signup: {
      eyebrow: "报名",
      title: "报个名，我好知道订几个位子。",
      // Shown instead of the identity fields when this browser has signed up
      // before, so a regular only picks a session.
      // 「帮我问得更具体」在报名表里的几句结论。按钮和说明沿用码头那几句，
      // 这几句另写：码头说的是「发」，这里是报名，而且没有「想聊的」那一栏。
      coach: {
        // 报名表上用短一点的说明；码头那边保留原来那句。说清两件事就够：发给谁、不按不发。
        coachNote: "点了才会把这句发给 DeepSeek 追问一句；不点不发。",
        coachEnough: "这句已经够具体了。",
        coachSharper: "这样就够了，比刚才那句好接多了。",
        coachSocial: "这更像是想认识人，也很好。想让人当场接得上，可以改成一个具体的问题。",
        coachSpent: "这个按钮暂时用不了，不影响报名。",
      },
      returning: {
        // {name} is substituted in the client component. Must not be a
        // function: this object is passed from a Server Component into a
        // Client Component, and functions cannot cross that boundary.
        hello: "{name}，欢迎回来。选个场次、点一下这次来想带走什么就行，其余的我这儿都有。",
        notYou: "不是我，或者要改资料",
      },
      fields: {
        name: "怎么称呼你",
        namePlaceholder: "名字或网名都行",
        email: "邮箱",
        emailPlaceholder: "选填",
        emailRequired: false,
        wechat: "微信号",
        wechatPlaceholder: "微信号，不是昵称",
        wechatRequired: true,
        wechatHint: "活动通知走微信群，留了我拉你进群。微信号在：微信 → 我 → 头像右边「微信号：」后面那串，不是你的昵称。",
        // 必答的单选，用来数「这场来的人里，有几个是带着生意来的」。按场次存，
        // 同一个人下周换了来意，不会覆盖这周的答案。存储值不能改：按它计数。
        // 2026-10-05 报名表重构：先分类，题目跟着类别变。存储值不变（biz/product/learn/tech），
        // 「其他」去掉了——它从来不决定任何事。
        purpose: "你更像哪一类？",
        purposeOptions: [
          { value: "biz", label: "做生意 / 开公司，想用 AI 带客户、省人手" },
          { value: "product", label: "在做产品 / 写代码，有东西能打开给人看" },
          { value: "learn", label: "刚开始用 AI，想学怎么用" },
          { value: "tech", label: "找机会：工作、项目、合作" },
        ],
        steps: ["你是谁", "你更像哪一类？", "关于你（选填）", "哪一场？"],
        recommended: "做东西的朋友也可以看看周二 Build Tuesday：线上看 James 用 AI 现场做产品，共创会员参加。周四有空位也欢迎来。",
        // 2026-11-01：周二的案例一就是老板的需求。默认仍是周四（免费入口），只提示一句。
        recommendedBiz: "想看一个产品从头到尾怎么用 AI 做出来？可以看看周二线上的 Build Tuesday，共创会员参加。",
        bizFocus: "最想让 AI 帮你哪一块？",
        bizFocusOptions: [
          { value: "leads", label: "找客户、获客" },
          { value: "content", label: "做内容、营销" },
          { value: "service", label: "客服、回消息" },
          { value: "ops", label: "内部流程、省人手" },
          { value: "unsure", label: "还不知道" },
        ],
        bizFocusHint: "选填，可多选。",
        buildingProduct: "一句话：你在做什么？",
        buildingProductPlaceholder: "比如：给会计事务所做的税务助手，内测中",
        buildingTech: "一句话：你擅长什么、想找什么？",
        buildingTechPlaceholder: "比如：会 React 和 AI agent，想找一起做产品的人",
        learnLevel: "现在用 AI 用到哪一步？",
        // 下面两题是给「这一场讲什么、要不要分场」用的：看一眼就知道屋里是
        // 老板多还是工程师多。都是选填，不答照样报上。存储值不能改：按它计数
        // （跟 src/lib/signup-profile.ts 里的列表一一对应），文字随便改。
        aiLevel: "你对 AI 有多熟？",
        aiLevelOptions: [
          { value: "none", label: "没怎么用过" },
          { value: "sometimes", label: "偶尔用" },
          { value: "daily", label: "每天用" },
          { value: "builder", label: "在做 AI 产品" },
        ],
        aiLevelHint: "选填。没用过也欢迎来，知道了好安排讲什么。",
        industry: "你在哪个行业？",
        industrySkip: "（跳过）",
        industryOptions: [
          { value: "tech", label: "软件 / 互联网 / IT" },
          { value: "ecommerce", label: "电商 / 零售" },
          { value: "food", label: "餐饮 / 食品" },
          { value: "property", label: "房产 / 建筑 / 装修" },
          { value: "finance", label: "金融 / 会计 / 保险" },
          { value: "professional", label: "法律 / 移民 / 咨询" },
          { value: "education", label: "教育 / 培训" },
          { value: "health", label: "医疗 / 健康 / 美容" },
          { value: "media", label: "媒体 / 内容 / 营销 / 设计" },
          { value: "trade", label: "外贸 / 物流 / 制造" },
          { value: "student", label: "学生 / 正在找工作" },
          { value: "other", label: "其他" },
        ],
        industryHint: "选填，选最接近的一个。",
        topic: "这周最想聊什么、或者最想问什么",
        topicPlaceholder: "想找会 iOS 的合伙人 / 想搞懂 R&D 税务抵免怎么申报 / 想看看别人的 AI 工作流",
        // 2026-11-01：做生意的人问「需求一句话」，答案直接进需求台账、周四现场念。
        topicBiz: "生意里最想让 AI 帮你做哪件事？",
        topicBizPlaceholder: "比如：每天回客人微信要两小时 / 每月花 800 刀请人写小红书，效果一般",
        topicBizHint: "顺手写一句现在怎么做、花多少时间或钱，最容易遇到能接的人。",
        // 2026-11-01：报周二时问这次带什么来，好提前排两个案例。存储值 need/project/help 不能改。
        tuesdayBring: "这次来周二，你带什么？",
        tuesdayBringOptions: [
          { value: "need", label: "带一个需求：想让 AI 帮我做件事" },
          { value: "project", label: "带一个项目：做了一半，想听意见" },
          { value: "help", label: "来帮忙拆：听听别人的，给点意见" },
        ],
        tuesdayBringHint: "带需求来的，James 会从里面挑一个，周二线上现场做给你看。",
        tuesdayNeedTopic: "什么需求？一句话",
        tuesdayNeedPlaceholder: "现在怎么做、花多少时间或钱、想要什么结果",
        tuesdayProjectTopic: "什么项目？一句话",
        tuesdayProjectPlaceholder: "做了什么、卡在哪、想听什么意见",
        // 这里刻意不再以「完全选填」开头。前 49 份报名里只有 3 个人填了这栏，
        // 而它是唯一能提前知道大家想要什么的入口——先说清楚它有什么用，
        // 退路留在最后一句。
        topicHint: "越具体，越容易有人当场接上。",
        // 08-13 有人反馈：来之前翻过成员墙，对几个人先有了印象，但墙上只有一部分人，
        // 剩下的还得现场花时间聊，聊完才发现不相关。当天实测 56 份报名只有 14 张卡在墙上——
        // 缺的不是意愿，是「认领 + 发布」两道闸。这个勾选把两道闸压成一个明示的同意。
        publishCard: "把上面这些放到成员墙上",
        publishCardHint: "名字、在做什么、这周想聊什么会出现在成员墙上。邮箱和微信号永远不公开，随时可以撤下来。",
        contactPrivacy: "微信号只有主办人看得到，不公开、不外传。",
        building: "你在做什么？",
        buildingPlaceholder: "在做的产品、在折腾的东西，或者最近在学什么。一两句就够。",
        // 「想不想上去讲讲」。09-28 起不再分桌，想展示东西的人在「本周主题」那一段讲。
        // 选项的存储值仍是 yes/maybe/listen —— signup-stats.ts 与 /admin 按它统计，不能动。
        demoIntent: "这次想上去讲讲吗？",
        demoProduct: "能现场打开给大家看吗？",
        demoOptions: [
          { value: "yes", label: "能，打开就能看" },
          { value: "maybe", label: "做了一半" },
          { value: "listen", label: "这次先听" },
        ],
        demoIntentHint: "不用做完。有东西想给大家看，报名时选开场分享就行。",
        // 开场分享（2026-10-15）：周四开场由成员分享，不是主办人一个人讲。报周四的人都会被问到。
        openingShare: "这周想讲讲你那一行怎么用 AI 吗？",
        openingShareOptions: [
          { value: "yes", label: "想，我来分享" },
          { value: "maybe", label: "可以，看情况" },
          { value: "listen", label: "这次先听" },
        ],
        openingShareTopic: "分享什么？一句话就行",
        openingShareTopicPlaceholder: "你那一行交给 AI 的一件事、省了多少、哪里没走通……",
        openingShareHint: "每场请一两位成员讲自己那一行交给 AI 的一件事：以前怎么做、现在省了多少、哪些试过不行。选中的会提前私信你，一起准备。",
        // 到场每人一单（2026-10-15）：免费参加，但每人在店里点一份。
        pickOne: "选一样",
        // 散场聚餐（2026-10-15）：可选、付费占座、统一价、几样菜式。
        dinner: "散场后留下聚餐（{price} 澳元含 GST，一道主菜 + 一杯咖啡，限 {cap} 席）",
        dinnerDish: "选一个菜式",
        dinnerHint: "{place}，{time}。每人先 2 分钟自我介绍，再每人 5 分钟问答，保证每个人的时间一样。主菜在下拉里选，咖啡到场再点。付了款才算占座，不退款，来不了可以转给别人。",
        session: "打算参加哪一场？",
        // Appended to every option. The dropdown is what people actually
        // read when choosing, and a date alone lets someone who works
        // weekday mornings pick one without ever noticing the time.
        sessionTimeSuffix: "上午 10:30",
        // 报满 40 人的场次在下拉里标出来。仍然能选，选了就是登记候补（capacity.ts）。
        sessionFull: "已满·只能候补",
        // Without this option someone who works Thursdays has two choices:
        // pick a date they will not attend, or close the page. The first
        // corrupts the headcount the table is booked against; the second is
        // the person lost. Listed last so the default stays a real session.
        sessionNone: "上午都来不了（以后有晚上或周末的场，先通知你）",
        // Asked of everyone, not just the people who picked "none". Whether a
        // second session is worth running depends on total demand, and a
        // Thursday regular who would also come on a Saturday is part of that.
        availability: "除了周四上午，你还能来什么时间？",
        availabilityOptions: [
          { value: "weekday_evening", label: "工作日晚上" },
          { value: "weekend_day", label: "周末白天" },
          { value: "weekend_evening", label: "周末晚上" },
        ],
        // 表单末尾那一折的标题。里面三栏都是只对我有用、对填表的人没用的问题，
        // 所以默认收起来——它们不该给这张表增加长度。
        //
        // 标题写清楚里面装的是什么，而不是「更多选项」：看不见里面有什么的折叠
        // 区没人会去点开，这是折叠这个做法最常见的失败方式。
        extras: "更多选填：邮箱、来源、成员墙",
        // 两栏关于 AI 用量的问题，都是选填，也都是给我看的、不是给填表的人看的：
        // 用来判断这屋子的技术密度，以及海外/国内模型各占多少。
        //
        // 之前 topic 那个文本框放末尾只有 49 份里 3 个人填，但那是要动脑写字的；
        // 这两栏是点一下的方块，和 availability 一样，不是同一件事。
        aiModels: "平时主要用哪些 AI？",
        aiModelsHint: "选填，可多选。",
        // 分成海外/国内两排，是因为这份统计最想要的就是这条线。选项的存储值
        // 自带 intl_ / cn_ 前缀，所以两边各有多少人可以直接从值上数出来，
        // 不需要在别处再维护一张「哪个模型算哪边」的对照表。
        aiModelGroups: [
          {
            label: "海外",
            options: [
              { value: "intl_openai", label: "ChatGPT / GPT" },
              { value: "intl_claude", label: "Claude" },
              { value: "intl_gemini", label: "Gemini" },
              { value: "intl_other", label: "其他海外（Grok、Llama…）" },
            ],
          },
          {
            label: "国内",
            options: [
              { value: "cn_deepseek", label: "DeepSeek" },
              { value: "cn_qwen", label: "通义千问 Qwen" },
              { value: "cn_kimi", label: "Kimi" },
              { value: "cn_doubao", label: "豆包" },
              { value: "cn_other", label: "其他国内（智谱、MiniMax…）" },
            ],
          },
        ],
        // 刻意不问「一个月烧多少 token」。真要答那个数得去翻三个后台的账单页，
        // 大多数人答不上来，于是这一栏就会空着。问花多少钱是同一件事的一个
        // 便宜代理：订阅和 API 的价钱是大家本来就记得的数。
        aiSpend: "每个月在 AI 上大概花多少？",
        aiSpendHint: "选填，选最像你的一档，按美元算。",
        // 下拉的第一项，也是默认项。空值＝没回答，跟没点开这一折是同一个结果。
        // 用下拉而不是五个单选方块，除了省掉四行高度，还顺手解决了单选点了
        // 取消不掉的问题——想反悔的人选回这一项就行。
        aiSpendSkip: "（跳过）",
        aiSpendOptions: [
          { value: "free", label: "只用免费的" },
          { value: "lt_50", label: "一两个订阅（50 以内）" },
          { value: "50_200", label: "订阅之外还调 API（50–200）" },
          { value: "200_1000", label: "API / agent 天天在跑（200–1000）" },
          { value: "gt_1000", label: "跑批量任务或带着团队用（1000 以上）" },
        ],
        source: "怎么知道这个活动的？",
        sourcePlaceholder: "选填",
      },
      // Sits under the form rather than inside it. Someone deciding whether to
      // come should see what the thing costs before they commit — but it must
      // never look like a step, or it stops being optional.
      supportNote: "12 月 10 日这场免费。场地每周会有最低消费或场地费，通常一两百澳元，目前我垫着——",
      supportNoteCta: "这活动的开销",
      supportNoteTail: "。想一起分摊的随意，不分摊照样来。",
      // 用「告知」而不是勾选框：出镜与否本来就是现场随时能改的事，
      // 一个必勾的框只会让人觉得被迫签字。退路写在前面，比声明本身更重要。
      cameraNotice:
        "现场会拍照、录短视频，以后可能直播。不想出镜，到场说一声；已发出的想撤下，随时告诉我。",
      submit: "提交报名",
      submitting: "提交中…",
      // Stated outright, because "收到了。" alone left people asking in the
      // group whether the signup had gone through.
      successTitle: "报名成功。",
      waitlistTitle: "报上了，在候补名单上。",
      waitlistBody: "这一场的 40 个座位满了，你在候补名单上。场地坐不下更多人，所以没报上的请改到下一场——打开 vibethursday.com/my 就能改。有人取消、或者有特殊情况，我会单独通知你，收到通知再来。",
      successAll: "你现在一共报了 {n} 场：",
      successTagBooked: "已报上",
      successTagWaitlist: "候补（收到通知再来）",
      // 10-01：很多人不确定自己报上没有。成功页顶上那张「凭证」的提示。
      successPassHint: "截个图存着。到了现场签到时报这个名字就行。",
      successMore: "只想来其中一场的话，打开 vibethursday.com/my，把多出来的那场取消就行。",
      successNoSession: "这次没选场次，已经登记上了，有合适的场会通知你。",
      // 刚开始学的人：第 ④ 步先推收费小班（James 2026-10-06），也能改报周四。
      classStep: "接下来怎么学？",
      // 2026-11-01：收费课已定（/class 的 AI+IP 实战课），卡片直接给课和链接。
      classCardTitle: "想有人带着学？",
      classCardBody: "12 月 13 日（周日）澳洲 AI 实战营：别再只学概念，直接做视频、做内容。699 澳元，含午餐；老学员有 3 次复训机会。",
      classCardCta: "看课程安排、报名 →",
      classSubmit: "先登记，有新课先通知我",
      thursdayInstead: "我还是想先来周四看看 →",
      classInstead: "← 还是报名小班课",
      classDone: "登记好了。12/13 的课程安排和报名在 vibethursday.com/class，有新课我也会先私信你。",
      successBody: "地址在 vibethursday.com/go，当周的提醒在微信群里发。留了微信号的话，我会拉你进群。",
      // The Chinese form makes email optional, and most leave it blank — telling
      // them to watch their inbox sends them looking for something never sent.
      successBodyNoEmail: "我会用你留的微信号拉你进群，地址和当周提醒都在群里发。",
      // 09-28：「我报上了吗」「报错周四怎么改」是那周群里问得最多的两句。
      successMy: "想改时间或取消，打开 vibethursday.com/my。",
      // The exact values on record. Claiming a card matches these as written,
      // and people were reproducing them from memory and missing.
      successRecap: "你登记的是",
      successRecapName: "名字",
      successRecapWechat: "微信号",
      successRecapEmail: "邮箱",
      successRecapHint: "换手机认领名片时，照这里原样填。",
      successSwitched: "{date} 已经帮你取消了，位子让给了别人。",
      // The highest-intent screen on the site, and claiming a card needs exactly
      // the signup that was just created. Anywhere else this ask is a chore.
      successClaimBody: "顺手认领成员名片：已经预填好，当天还能当桌牌用。",
      successClaimCta: "认领我的名片",
      // A quiet second line, never a second button. The card feeds the member
      // wall — the only thing here that accumulates, and the page shown to
      // anyone considering coming — so two competing CTAs would cost more
      // there than they could win back in coffee money.
      successSupportBody: "另外，这个活动的场地费是我先垫的——",
      successSupportCta: "想搭把手的话看这儿",
      successSupportTail: "。不搭把手照样来。",
      errorGeneric: "提交失败了。稍等一下再试一次，或者直接扫码加我微信。",
      errorRobot: "人机验证没通过。刷新页面重试一次。",
      errorRequired: "名字和微信号是必填的。",
      errorNeedContact: "至少留一个联系方式，微信号或邮箱都行。",
      // Soft check: shown once, and a second tap submits as-is.
      errorWechatId: "这个看起来像微信昵称，不像微信号。微信号在：打开微信 → 我 → 头像右边「微信号：」后面那串，一般 6 位以上、字母开头，也可以填手机号。昵称搜不到人，我没法拉你进群。确认没填错的话，再点一次提交。",
      errorPurpose: "选一下「你更像哪一类」，一个就行。",
      // Build Tuesday（2026-10-04）：周四人太多，在做东西的人分去周二。
      // 下拉里周二那一项的后缀，取代周四的「上午 10:30」。
      sessionTimeSuffixTuesday: "10:30 · 线上 Build Tuesday",
      // 报名表上方的一句分流：周四是什么、不是什么，另外两种去哪。小班还没定，只说「想要的人多就开」。
      hook: "周四是交流局。有具体需求或在做东西的，来周二 Build Tuesday；想有人带着学的，看看我们的收费课程。",
      hookTuesdayCta: "看看 Build Tuesday",
      // Thursday and Tuesday side by side, above the form (2026-10-15): people
      // could not tell them apart or find how to sign up for Tuesday.
      // Folded table and the line pointing at the rules (2026-11-02).
      compareFold: "周四和周二有什么不同？点开对比",
      rulesNote: "报名即同意五条规矩 →",
      compare: {
        rows: ["时间地点", "给谁", "怎么进行", "人数", "费用"],
        thursday: {
          name: "周四 Vibe Thursday",
          cells: ["每周四 10:30–12:00 · Chatswood The Avenue", "做生意的、刚开始用 AI 的、想认识人的", "开场成员分享 + Q&A + 自由交流", "40 人", "免费参加，到场每人在店里点一份"],
        },
        tuesday: {
          name: "周二 Build Tuesday",
          cells: ["每周二 10:30–12:00 · 线上（Zoom）", "想看产品怎么用 AI 做出来的人：在做东西的、做生意的都合适", "看 James 现场用 AI 做一个真实的产品，再讲哪些产品能赚钱", "共创会员和导师团；前一天晚上 8 点截止报名", "共创会员参加（599 澳元一期 4 周），没有单次票"],
          cta: "报周二",
        },
      },
      // 选了「在做产品」「会技术」但报的是周四时，在目的题下面出现。
      tuesdayHint: "你在做东西的话，也可以看看周二的 Build Tuesday：线上看 James 用 AI 现场做产品，共创会员参加。",
      tuesdayHintCta: "改报周二",
      // 周四进了候补、周二还有位子时，成功页上出现。
      tuesdayOverflow: "周四满了。{date}的 Build Tuesday（线上，共创会员参加）还有位子：",
      tuesdayOverflowCta: "去改到周二",
      // A paid Build Tuesday (2026-10-14): the one step left after booking.
      feeMember: "这一场你不用付门票。",
      // 共创会员升单（2026-11-02）。2026-11-05 起周二线上、没有单次票，共创会员改成
      // 599 一期 4 周、一次付清。
      memberUpsell: {
        title: "周二线上，共创会员参加",
        body: "599 澳元一期 4 个周二，一次付清，不会再扣款。4 周够做出一个产品。",
        cta: "了解共创会员",
      },
      // 报了线上周二、但不是共创会员也不在导师团的人（2026-11-05）。
      onlineMembersOnly: "周二线上只对共创会员和导师团开放。还不是会员的话，办了就能来。",
      onlineMembersOnlyCta: "了解共创会员",
      feeDue: "最后一步：转账 {amount}，位子才算确认。",
      feeDueCta: "去付款",
      // 一键直接打开刷卡页（2026-11-02）。
      feeDueCardCta: "刷卡付款 {amount}（支持 Apple Pay / Google Pay）",
      // 付过钱但网站没记录的人（线下转账、别的渠道）：给一条找主办人的路。
      payMissing: "已经付过 599 会员费或这一场的门票，但这里没认出来？加 James 微信说一声，核对后帮你改。",
      payMissingCta: "加 James 微信",
      payMissingHref: "/#contact",
      dinnerDue: "聚餐占座：去付款，付了才算占上。",
      // 刷卡付款开启时（2026-10-19）：先给 {minutes} 分钟付款，过时自动释放。
      feeDueHold: "最后一步：{minutes} 分钟内付款 {amount}，付完位子才锁定，过时自动释放给别人。",
      dinnerDueHold: "聚餐座位先为你保留 {minutes} 分钟，付完才锁定，过时自动释放。",
      dinnerDueCta: "去付聚餐的钱",
      dinnerWaitlist: "聚餐席位已满，你在候补名单上，有空位会微信通知你。",
      dinnerSkipped: "这一场周四你在候补，聚餐要等报上之后再订。",
      // 成功页一问（选填）。只看大家想要哪种，不报名、不收钱。
      interestTitle: "以后还想来哪种？选填，点一下就行。",
      interestOptions: [
        { value: "tuesday", label: "周二线上：看 James 用 AI 现场做产品" },
        // 写明收费（James 10-05 改了 10-04 的决定）：先过滤只想要免费的人，也让之后私信时
        // 预期一致。不写价格——还没定。
        { value: "class", label: "收费小班：有人带着一步步做" },
        { value: "none", label: "都不用，周四就够了" },
      ],
      interestThanks: "记下了，谢谢。",
      // 点了「小班」：先把预期说清楚，之后私信过去才不突兀（2026-10-05）。
      interestThanksClass: "记下了。课程是收费的，安排和报名在 vibethursday.com/class，有新课我会先私信你。",
      errorEmail: "这个邮箱地址看起来不太对。",
      // 周二前一晚 20:00 截止（2026-11-04）：表单开着过了点再提交，明说，不假装报上了。
      errorClosed: "这一场的报名已经截止了。刷新页面，选下一场。",
    },

    // NSW Small Business Month 2026: the certificate and thank-you letter. The
    // images are flattened and masked; the copy never names the legal entity.
    thanks: {
      eyebrow: "NSW 小企业月 2026",
      title: "收到了 NSW 小企业专员的感谢信。",
      lede: "2026 年 10 月，我们作为合作伙伴（Collaboration Partner）参加了 NSW 小企业月。活动结束后，NSW Small Business Commission 寄来了证书和感谢信。",
      certificate: "感谢证书",
      certificateAlt: "NSW Small Business Commission 颁发的 2026 年小企业月合作伙伴感谢证书",
      letter: "感谢信",
      letterAlt: "NSW 小企业专员 Kalina Koloff 写给 2026 年合作伙伴的感谢信，日期 2026 年 11 月 27 日",
      note: "部分信息已打码。点图片看大图。",
    },

    faq: {
      eyebrow: "05 常见问题",
      title: "先回答几个大概率会问的。",
      items: [
        {
          q: "我什么都还没做出来，能来吗？",
          a: "能。上去分享是可选的，来听的人永远比讲的人多。想讲的门槛也很低——不用做完，讲你那一行真交给 AI 做过的一件事就行，试过不行的反而最好聊；手上没产品也行，带一个具体的问题来就够。真正的门槛只有一个：你得对这件事有真兴趣，不是来发名片的。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "需要会写代码吗？",
          a: "不需要。用 AI 做出来的东西不一定是代码——一条内容流水线、一个自动化工作流、一套提示词，都算。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "讲中文还是英文？",
          a: "现阶段以中文为主，暂时也没有开英文场的计划。中文不是限制，是这个局能聊得深的原因——悉尼英文的 AI 聚会不缺，缺的是这个。以后真要开，那会是另外一场，不会把这场改成英文。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "具体在哪？",
          a: "The Avenue，465 Victoria Avenue, Chatswood NSW 2067——Brown St 和 Railway St 转角那栋圆形的楼，Chatswood 火车站出来就是，从院子那边进。这是 12 月 10 日那场的地址；2 月 18 日起的收费场，地址以购票页为准。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "要钱吗？",
          a: "12 月 10 日这场不要钱。2027 年 2 月 18 日起要买票，39 澳元，含一杯喝的和一份点心。12 月 10 日每人点一杯，咖啡、茶、饮料都行，不一定得是咖啡，各自买单。想给这个局搭把手的话，",
          href: "/support",
          linkLabel: "这儿有个入口",
          aTail: "；不搭把手照样来，也没人会知道谁给了谁没给。另外不接「花钱换讲话时间」那种赞助：台上的时间靠做出东西来换，不靠掏钱换。将来如果有人白提供场地、不要求宣讲时间，那是另一回事。",
        },
        {
          q: "我能在这里推我自己的产品吗？",
          a: "可以给大家看你做的东西、讲你是怎么做的，这本来就是形式的一部分。但台上不打广告、不拉人报课。找用户、找合伙人、找反馈，写在你的成员卡上，散场后自由聊的时候去找人。别人讲的时候不是你的场子，这条对所有人一样，包括我。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "为什么是上午？下午不是更闲吗？",
          a: "下午三点正好撞小学放学，家里有孩子的一律来不了。上午还顺带解决一个实际问题：不少咖啡厅下午三四点就打烊，上午反而好占位子。上午上班来不了的话也别走——报名时把场次选成",
          href: "#signup",
          linkLabel: "「上午都来不了」",
          aTail: "，以后要是开晚上或者周末的场，我就按那份名单来找人。",
        },
        {
          q: "我这周来不了，下周还能来吗？",
          a: "当然。它每周都在，不用连着来。来了就是自己人。每次来之前",
          href: "#signup",
          linkLabel: "回来选个场次",
          aTail: "就行，我按人数订位子——第二次之后就是两下的事，资料都记着。",
        },
        {
          q: "报满了，进了候补，我还能来吗？",
          a: "原则上请改到下一场。每场 40 个座位，场地坐不下更多人——人一多，后面站着的人连话都听不清。满了之后报名的人进候补；有人取消、或者有特殊情况，我会按顺序单独通知候补的人，收到通知再来。没收到的话，在 vibethursday.com/my 改到下一个周四就行。",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "怎么知道我报上了？报错了周四怎么改？",
          a: "打开 ",
          href: "/my",
          linkLabel: "vibethursday.com/my",
          aTail: "，填报名时的名字和微信号，就能看到你报了哪几场、是不是在候补，也能改到别的周四或者取消——来不了的话取消一下，位子就能让给候补的人。",
        },
      ],
    },

    contact: {
      eyebrow: "06 联系",
      title: "找不到人？加我微信。",
      lede: "场地临时变动、来之前想先问点什么、或者当天在楼下迷路了——扫码直接找我，比发邮件快。",
      caption: "微信扫码加我",
      alt: "James 的微信二维码",
    },

    // ── 开销 ──────────────────────────────────────────────────────────
    // 这一页的第一句必须是「免费」，不是「支持我们」。顺序反过来，
    // 它就从「成本透明」变成了「开始收费的第一步」——那正是要避免的读法。
    /**
     * The NSW Small Business Month landing page.
     *
     * This is where the "Book now" button on this event's listing on
     * nsw.gov.au lands. Two things follow from that. It has to answer "is this
     * for me" for somebody who has never heard of the meetup and arrived from a
     * government calendar, not from the WeChat group — so it repeats what the
     * home page assumes you know. And the program's terms forbid an event being
     * used to promote products or services, so nothing on it is for sale.
     */
    sbm: {
      meta: {
        title: "NSW 小企业月 · 两场免费 AI 早场 · Vibe Thursday",
        description:
          "10 月 8 日与 15 日，Chatswood，免费。NSW 小企业月官方活动，全程中文，专为做生意的人。现场不推销任何产品或服务。",
      },
      eyebrow: "NSW 小企业月 2026",
      title: "两个上午，讲 AI 对做生意的人真正有用的部分",
      lede:
        "这是 2026 年 NSW 小企业月（NSW Small Business Month）的官方活动之一，由新南威尔士州政府主办的项目。免费、线下、全程中文。",
      fromGov:
        "如果你是从 NSW 政府的活动页过来的：这里是报名的地方，往下拉就是表单。",

      sessionsTitle: "两场讲什么",
      sessions: [
        {
          date: "10 月 8 日（周四）· 上午 10:30 – 12:00",
          title: "这一年 AI 对一门小生意真正变了什么，哪些是噪音",
          body:
            "网上关于 AI 的文章，多数是写给做软件的人看的。这一场讲的是另一份清单：真正改变了「找到一个客户、回复一个客户、报出一个价」要花多少成本的那几件事——以及长得多的那份「只是演示」的清单。",
        },
        {
          date: "10 月 15 日（周四）· 上午 10:30 – 12:00",
          title: "当客户不再搜索、而是去问 AI，你怎么被找到",
          body:
            "越来越多人不是在搜索框里打字，而是直接问 AI 要一个推荐。这一场用一个真实例子走一遍：一门生意要先具备哪些东西，AI 才可能报出它的名字——以及哪些做了完全没有区别。",
        },
      ],

      formatTitle: "现场是什么样子",
      format: [
        "成员讲自己那一行怎么用 AI：省了多少、哪些试过不行。不是产品演示。",
        "每人一句自己做哪一行，散场前找到同行。",
        "全程中文。悉尼不缺英文的 AI 活动，缺的是这一个。",
      ],

      newcomerTitle: "第一次来的话",
      newcomerBody:
        "Vibe Thursday 是一个每周四上午的悉尼 AI 聚会，从 2026 年 8 月起每周都在办，每场二三十个人。10 月这两场是它挂进 NSW 小企业月官方日历的场次——形式和平时完全一样，只是这两场我们特意把话说给做生意的人听。",
      newcomerNote:
        "不需要懂技术，不需要带电脑，也不需要准备任何东西。",

      noSellingTitle: "这两场不会发生的事",
      noSelling: [
        "不介绍、不推广、不销售任何产品或服务。",
        "没有任何付费的后续安排，也没有「先免费体验再收费」那一套。",
        "不会有人在散场时拿到一份报价单。",
      ],
      noSellingNote:
        "这是 NSW 小企业月的条款要求，也是我们本来就在做的事——这个活动从第一场起就是免费的。以上说的仅指 10 月 8 日和 15 日这两场。",

      signupTitle: "报名",
      signupLede:
        "填一分钟。这是我们唯一能知道要摆几张椅子的方式。",

      acknowledgement:
        "本活动是 2026 年 NSW 小企业月项目的一部分，与新南威尔士州政府合作举办。",
      back: "看看平时每周四是什么样",
    },
    support: {
      meta: {
        title: "这个活动的开销 · Vibe Thursday",
        description:
          "12 月 10 日及之前的周四免费。但它不是零成本——场地每周有最低消费或场地费，通常一两百澳元。想搭把手的话，入口在这儿。",
      },
      eyebrow: "开销",
      title: "到 12 月 10 日，周四免费。但它不是零成本。",
      lede: "先把最要紧的说完：12 月 10 日及之前的周四免费，没有门票；2027 年 2 月 18 日起要买票。这一页不是在卖什么。",

      costTitle: "每周的开销",
      costItems: [
        {
          label: "场地",
          value: "一两百澳元",
          note: "有的场地收最低消费，有的收场地费，每周不一样，也跟来多少人没关系。通常在一两百澳元之间，个别场次会更高。",
        },
        {
          label: "你的那一杯",
          value: "各付各的",
          note: "场地那边的规矩是每人点一杯——咖啡、茶、气泡水、果汁都行，不一定得是咖啡。这跟上面那笔完全无关，各付各的。",
        },
      ],
      costNote:
        "这笔目前是我先垫的。不是垫不起，是没必要一个人扛着。",

      askTitle: "想一起分摊的话",
      askBody:
        "十块二十块都行，一次、偶尔、或者从来不给，都完全没关系。来的人里大多数不会给，这很正常，也不影响任何事。",
      askScaleNote:
        "给个参照：一场的场地大概是一两百澳元，到场二十来个人，也就是人均几块钱。不用多给，这不是筹款。",
      askOptIn:
        "想上「谁在一起撑着这件事」那份名单的话，付款留言里写个名字就行。不写就不上，我也不会问。",
      linkCta: "分摊一笔",

      thanksTitle: "谁在一起撑着这件事",
      thanksLede:
        "跟开源项目一样，contributor 从来不只是出钱的人：带朋友来的、上去讲过的、帮着张罗的，都在这儿。名单是自愿上的——想上就在转账留言里写个名字，不写就不上，没人会问。",
      thanksKinds: {
        money: "分摊过场地",
        demo: "讲过东西",
        brought: "带人来过",
        helped: "帮过忙",
      },
      thanksNote:
        "顺序就是先后，不是排名，也不记谁给了多少。没在这份名单上不代表任何事——大多数人本来就不会来登记。",

      rulesTitle: "三条不会变的",
      rules: [
        "不会有人因为没给而被看出来。谁给了、给了多少，我不会说；「谁在一起撑着这件事」那份名单是自愿上的——给了但不想上名单，跟从来没给过，在这一页上长得一模一样。",
        "给过钱不换来任何东西——不换讲话时间，不换排序，不换任何优待。台上的时间靠做出东西来换，这条对所有人一样，包括我。",
        "多出来的钱不退，滚到下一场，也留着应付场地涨价这类事。不够的我补。",
      ],

      back: "← 回首页",
    },

    footer: {
      tagline: "每周四见。",
      // 2026-12-01：周二暂停，只写周四。
      location: "每周四上午 10:30 · 悉尼",
      supportLink: "这个活动的开销",
      consultLink: "约 James 一对一咨询",
      botLink: "VT Bot：微信里的 AI 助理",
      // The label on the GitHub mark. It is never shown — the mark carries the
      // link — but it is what a screen reader announces, so it is translated
      // even though the slogan beside it is not.
      sourceLink: "在 GitHub 上看这个网站的源代码",
    },

    // ── 成员墙 ────────────────────────────────────────────────────────
    // 主语是「人」，不是「作品」。所有文案都要守住这一点：没有产品的人
    // 读到任何一句都不该觉得自己不该出现在这儿。
    members: {
      meta: {
        title: "成员目录：悉尼做 AI 的人 · Vibe Thursday",
        description:
          "悉尼 AI 社群 Vibe Thursday 的成员目录：独立开发者、老板、顾问、自媒体人，各自在做什么、在找什么、能帮什么。按角色和标签（AI Agent、自媒体、出海、电商……）筛选，找合作、找客户、找同行。",
        // One member's page: appended to their headline and bio.
        memberOf: "{name} 是悉尼 AI 社群 Vibe Thursday 的成员",
        // A card with no headline or bio: still its own sentence, never the
        // directory's description (the audit found those duplicated).
        memberOnly: "{name} 是悉尼 AI 社群 Vibe Thursday 的成员。名片上写着在做什么、在找什么、能帮什么，周四上午在悉尼的 AI 聚会上可以当面聊。",
      },
      eyebrow: "成员",
      title: "来过的人，和他们在做的事。",
      lede: "以前这些都发在群里，翻两天就没了。现在它们在这儿。没有产品也可以有名片——「想找什么」比「做过什么」更有用。",
      claimCta: "认领我的名片",
      editCta: "编辑我的名片",
      thisWeek: "本周四会来",
      // 同一组，但墙正在回头看的时候用这个。周四中午一过，「下一场」就滚到
      // 下周，今天这批人会整组消失——而中午到下午恰恰是有人在想「刚才跟我
      // 聊的是谁」的时候。见 sessions.ts 的 sessionInFocus。
      lastSession: "上一场来了",
      everyone: "所有成员",
      // 用在「本周四会来」那组存在的时候。第二组装的是「其余的人」，
      // 管它叫「所有成员」是错的——本周那几位并不在里面。
      others: "其他成员",
      empty: "还没有人认领名片。你可以是第一个。",
      emptyFiltered: "这个筛选下还没有人。",
      countLabel: "{n} 位",
      attended: "出席 {n} 次",
      lookingFor: "想找",
      canHelp: "能帮",
      // 直接读报名表最近一次填的「这周想聊点什么」，成员自己不用动。
      // ★ 回答的回报，刻意做成一个列表而不是一个数字：「他答过这四件事」说明
      // 他懂什么，那是撮合信息；「他有 47 分」是名次。
      answered: "在码头上答过 {n} 条",
      thisWeekTopic: "本周想聊",
      // 同一栏，写在过去某一场的时候用这个。之前只有「本周想聊」一个标签，
      // 于是不是本周的就干脆不显示——结果整站大部分时间一句都不显示。
      topicOn: "{date}想聊",
      // 报名时选了「上午都来不了」的人，那句话不属于任何一场。
      topicUndated: "想聊",
      visit: "打开",
      back: "← 所有成员",
      filterAll: "全部",
      clearTag: "清除标签筛选",
      // 想不起名字是这面墙最常见的用法：聊得很好，散了场，脑子里只剩
      // 「那个做 SEO 的」。角色 chip 筛不出这种——它只有六个大类。
      // 所以搜索框搜的是自由文本那几栏，不是名字。
      searchLabel: "在成员里搜",
      searchPlaceholder: "搜名字或在做什么，比如 SEO",
      searchSubmit: "搜",
      searchClear: "清除搜索",
      // Directory (2026-11-02).
      tagsLabel: "热门标签",
      worksOnly: "有作品的",
      pageLabel: "第 {p} / {n} 页",
      prev: "← 上一页",
      next: "下一页 →",
      results: "{n} 位",
      searchEmpty: "没搜到「{q}」。换个词试试，或者他可能还没认领名片。",
      // 2026-11-02：报过名但搜不到自己——名片要先认领、公开才上墙。
      claimHint: "报过名却搜不到自己？名片要先认领、点「公开」才会出现在这里，一分钟。",
      claimPublishCta: "认领 / 公开我的名片",
      identityLabel: "按身份看",
      identity: { mentor: "导师团", builder: "共建者", cocreator: "共创会员", member: "其他成员" },
      roles: {
        builder: "在做产品",
        business: "有公司 / 业务",
        advisor: "专业服务",
        creator: "做内容",
        organiser: "有社群",
        listener: "先来听",
      },
      kinds: {
        product: "产品",
        business: "业务",
        media: "自媒体",
        community: "社群",
        profile: "主页",
      },
      // 阶段是标签，不是门槛。「本地跑通」在一个 builders 的局里是完全
      // 合法的展示物——它意味着这人卡在某处，桌上可能就有人能接。
      stages: {
        idea: "💡 想法阶段",
        local: "🔧 本地跑通",
        beta: "🧪 内测中",
        live: "🚀 已上线",
        revenue: "💰 已有收入",
      },
      platforms: {
        xhs: "小红书",
        wechat: "公众号",
        x: "X",
        linkedin: "LinkedIn",
        youtube: "YouTube",
        podcast: "播客",
        github: "GitHub",
        substack: "Substack",
        other: "其他",
      },
    },

    /**
     * 码头 —— /wharf。
     *
     * 这一页没有任何新的输入框。它显示的是报名表上「这周最想聊什么、或者最想问
     * 什么」那一栏，四场下来填写率从 19% 涨到了 80%，而在这一页之前，那些句子
     * 几乎在站上看不见：成员卡只在本人报了「下一场」的时候才显示一句，所以上一场
     * 结束到下一周报名开始之间，整站一句都不显示。
     */
    wharf: {
      meta: {
        title: "码头 · Vibe Thursday",
        description:
          "来悉尼周四 AI 聚会 Vibe Thursday 的人带着什么问题：报名时写的那句「最想问什么」都挂在这儿，多是想用 AI 解决的生意难处。周四之前就能知道该找谁聊。",
      },
      eyebrow: "码头",
      title: "大家想问什么。",
      lede: "这儿挂的都是有人真的想问、但周四那一个多小时不一定问得完的东西。看到你答得上来的，当天找他聊十分钟就完了。",
      // 原来这儿写的是「因为我们真的在码头上——35 Wheat Road, Darling Harbour」。
      // 删掉了：那句话把一个板块的名字焊死在一个地址上，而场地是会换的。
      // 名字得能自己站住，换成梗本身就够了。
      place: "去码头搞点薯条。",
      // 海鸥说的话。梗是「今天好无聊，去码头整点薯条」——而它描述的，
      // 正好是这一页最需要发生的那件事：答得上来的人，闲着的时候过来看一眼。
      // 所以它不是贴在旁边的笑话，它就是给答题者的那句召唤。
      //
      // 冷着说。这个站从头到尾没有一个感叹号，海鸥也不例外。
      say: {
        waiting: "今天好无聊…… 本周挂了 {n} 个问题",
        quiet: "本周还没人挂问题。往下翻，前几周的还在。",
        empty: "今天好无聊。",
      },
      thisWeek: "本周",
      // 同一个人同一句话只显示一条；超过三周没人接的、关了没人答的、更早的「想聊的」收在这里（wharf-tidy.ts）。
      foldedSummary: "更早的 {n} 条：超过三周没人接的、已经关了的",
      // 报名时选了「上午都来不了」的人。他们照样能有名片、照样能写问题，
      // 而且这一页是他们唯一还会被看见的地方。
      noSession: "周四上午来不了的",
      comingLabel: "本周四会来",
      emptyWeek: "这一场还没有人挂问题上去。报名的时候写一句，它就会出现在这儿。",
      older: "更早的 {n} 场、{m} 个问题不在这一页上——它们还在各自的成员卡上。",
      // ── 回答机制（Stage 1）────────────────────────────────────────
      // 两栏，不是过滤。判错的两个方向代价不对称：错误地把一条真问题归到
      // 「想聊的」里，丢的是一次真实撮合；反过来只是多一行。所以判据只在
      // 有明确社交信号时才移出问题栏，拿不准的一律留在能被回答的那一栏。
      laneQuestion: "问题",
      // 第三栏。跟「想聊的」是两回事：这些人是真想要一个答案的，
      // 只是没写清是什么，没人判断得了自己接不接得上。
      // 归到「想聊的」等于替他们改口，留在问题栏又把能接的那些压下去。
      laneVague: "还没问清楚",
      laneVagueNote: "这些是真问题，但还看不出该找谁。旁边那句是缺的那一块——当天碰到本人，先问这句。",
      laneChat: "想聊的",
      laneChatNote: "这些不是问题，是想认识什么人——它们不会有回答，但值得被看见。",
      status: {
        open: "靠岸",
        claimed: "有人接了",
        closed: "结了",
        sunk: "沉底",
      },
      comingCta: "我这场来答",
      comingSession: "选一场",
      comingNote: "{names} 会来答这条",
      answerCta: "在这儿写答案",
      answerPlaceholder: "答具体一点最有用——你怎么做的、卡在哪、有没有反例。",
      answerSubmit: "发上去",
      imageCta: "配一张图",
      imageChosen: "换一张",
      // ⚠️ 这一句比这个功能本身重要。截图里常常有比你以为的多得多的东西。
      imageWarning: "⚠️ 这是公开页面。发截图之前看一眼里面还有什么——营收数字、客户名字、别的标签页、key。",
      // 只有本人、且还没人接过或答过的时候才出现。有人接了就锁死——
      // 改一句已经有人回答的问题，等于把别人写的东西挪到另一个问题底下，
      // 而他不会知道。
      editCta: "改一下",
      editSubmit: "改好了",
      editPlaceholder: "补上缺的那一块，写成一句别人能判断自己接不接得上的话。",
      // ⚠️ 这一句是承重的。页脚写着「问题都是本人写的，原样放在这儿，一个字没改」，
      // 改过的那条必须自己说出来，否则那句话就是假的。
      edited: "本人改过",
      editDuplicate: "你已经有一条一模一样的了。",
      askCta: "问一个",
      askPlaceholder: "一句话，越具体越容易被接上。",
      similarAnswered: "之前有人问过差不多的问题，已经有人回答了，先看看：",
      similarSee: "去看回答",
      similarAskAnyway: "看过了，没解决，还是要问",
      similarMerged: "已经有人问过差不多的问题，还没人回答。你的名字加到了这条下面，有人回答时你们都能看到：",
      similarUnmerge: "不是一个问题，单独挂出来",
      similarOk: "好的",
      askSession: "哪一场想聊",
      askNoSession: "不指定场次",
      // ── 发问时的追问（DeepSeek）─────────────────────────────────
      // 挂上来的句子里有相当一部分太笼统，笼统的那些没人接，三周后沉底。
      // 这个按钮只做一件事：把缺的那一块问回去，让本人自己补一句。
      // ★ 它不改写、不拦截、不打分。写的还是他自己的话。
      coachCta: "帮我问得更具体",
      // 第二轮之后按钮换字。「再看一遍」说的是在磨同一句话，
      // 而「帮我问得更具体」说的是重新开始——同一个按钮，两个意思。
      coachAgain: "再看一遍",
      // 磨过一轮之后说「够具体了」是在自夸；这句把功劳给他。
      coachSharper: "这样就够了——比刚才那句好接多了，发吧。",
      coachEnough: "这句已经够具体了，直接发。",
      // ⚠️ 不能跟上面那句共用。「这不是个问题」和「这句够具体了」是两回事，
      // 合并之后线上真的发生过：有人写「聊产品,找需求,出主意」，模型判对了
      // ——那不是问题——而框子回他「这句已经够具体了」。
      // 这句不劝退也不拦，只说清会发生什么，剩下的他自己定。
      coachSocial: "这句会挂到「想聊的」那一栏——那栏不会有人来回答，但会被看见。想让人接得上，把它改成一个具体的问题。",
      // 用完了不能说「你这句挺好」——那是在告诉人家他通过了一个根本没跑的检查。
      coachSpent: "这个按钮今天用完了。直接发也行，本来就不拦你。",
      // 这个站没有统计、没有 CDN 字体、没有任何嵌入。这个按钮是唯一
      // 一处把访客写的东西发出去的地方，所以必须写在按钮旁边。
      coachNote: "按了上面那个按钮，才会把你写的这句发给 DeepSeek 换一句追问回来；不按就不会发。",
      oneAtATime: "你还有一条没结的问题。结了那条再问下一条——这样每条问题都有人负责。",
      closeCta: "这条结了",
      closeSubmit: "结帖",
      outcomeLabel: "拿到了什么",
      outcomePlaceholder: "一句话：你最后拿到了什么？（可以空着）",
      thankLabel: "请谁一份薯条",
      thankNobody: "不指定",
      // 薯条是收据，不是货币：挂在那一条回答上，不汇总成个人总分、不排序、
      // 不上成员卡、不能兑换。这条 2026-08-27 定过。
      // 记号是画出来的（ChipMark），所以这句里不要再放一个 🍟，否则一行两个。
      thanked: "{asker} 请了 {helper} 一份薯条",
      outcomeShown: "结果：{text}",
      answeredBy: "{name} 答的",
      working: "……",
      failed: "没成功，再试一次",
      signedOutNote: "认领过名片才能接问题和回答。",
      signInCta: "认领我的名片",
      copyLink: "复制这条的链接",
      langNote: "问题都是本人写的，原样放在这儿，一个字没改。",
      // 两张画的替代文本。写得具体一点：读屏的人拿不到画，但拿得到这句，
      // 而这两张画讲的是这一页的梗，不是装饰。
      // 四格漫画的台词。★ 它们是文字，不是画进图里的——图里的气泡是空的。
      // 这样中/繁/英三份都成立，能被选中、能被读屏念出来，也不用把别人的画
      // 整张搬过来。梗的原作是知乎上流传的那张两只海鸥的四格。
      strip: {
        // 第一格没有对话：两只鸟并排站着，看海。
        q1: "我们要飞向何方",
        a1: "我打算待会去码头搞点薯条",
        q2: "你误会我了伙计，我说的是咱们这一辈子的终极目标。归根结底，活着是为了什么",
        a2: "为了待会去码头搞点薯条",
      },
      gullAlt: "一只银鸥站在木栈道上，面无表情地盯着脚边掉的一根薯条。",
      panelAlt: [
        "两只银鸥并排站在码头的木栏上，望着海，谁也没说话。",
        "小的那只转过头去看大的那只，两只都张着嘴。",
        "大的那只的特写，嘴张着，眼神认真。",
        "小的那只的特写，嘴张着，一脸面无表情。",
      ],
      how: {
        title: "想让你的问题出现在这儿？",
        body: "报名的时候把「最想问什么」填了，并且勾上「把上面这些放到成员墙上」。就这两步，没有第三个地方要填。写得越具体越容易被接上——「怎么做增长」不如「做完的 app 只有自然量，第一批付费用户从哪儿找」。",
        cta: "去报名",
      },
      membersCta: "看成员墙",
    },

    /**
     * 场次存档 —— /sessions。
     *
     * 每一场是一个对象，而不是三个页面各知道一部分：照片在首页、问题在码头、
     * 人在成员墙（还是按最近出席排的）。在这一页之前，站上没有任何地方能回答
     * 「第三场那天发生了什么」。
     */
    archive: {
      meta: {
        title: "场次 · Vibe Thursday",
        description:
          "悉尼周四 AI 聚会 Vibe Thursday 从 2026 年 8 月第一场起的每一场：那天的照片、大家带来的 AI 问题、聊了什么、那天来了谁。",
      },
      eyebrow: "场次",
      title: "每一场，和那天发生的事。",
      lede: "照片、那天挂在码头上的问题、那天来的人——之前它们在三个页面上，现在在一条线上。",
      totals: {
        sessions: "已办",
        sessionsUnit: "场",
        signups: "报过名",
        signupsUnit: "人",
        cards: "成员卡",
        cardsUnit: "张",
        questions: "码头问题",
        questionsUnit: "条",
      },
      // ⚠️ 这一句不是免责声明，是口径。报名和到场是两个可以差出好几个人的数，
      // 而这个站只量得到前一个——第四场就出现过没报名直接来、且是全场最受欢迎
      // 展示者的情况。每一场真实的到场人数写在那一场自己的那句话里。
      totalsNote: "每一场实际来了多少人，写在那一场下面那句话里。",
      questionsLabel: "那天挂在码头上的问题",
      // 一场十几条问题，四场排下来页面就长得没人往下翻了。前三条摊开，其余折起来。
      moreQuestions: "还有 {n} 条",
      morePhotos: "那天的另外 {n} 张",
      noPhotos: "这一场没留照片，这张是另一场的现场（照片转绘，人物的脸都换掉了）。",
      // 画出来的，不是拍的——但它是照着那天的照片画的，所以画的确实是那个房间。
      // alt 要把这两件事都说清楚，不然读屏的人要么以为是照片，要么以为是随便画的。
      posterAlt: "{title}的手绘插画，照着那天的照片画的：咖啡馆里几张长桌和围坐的人，画里的人物都换成了手绘角色。",
      peopleLabel: "那天来的（已经上墙的）",
      // 只数已发布的成员卡，所以它一定小于真实到场数，说清楚免得被当成人数。
      peopleNote: "只数了认领过名片的人，所以这个数比当天实际到场少。",
      empty: "这一场还没有人上墙。",
      photoAlt: "点开看这一场的照片",
      backToWharf: "去码头",
      // ── 现场签到之后才有的 ──
      // 「到场」是这个站上第一个真正的到场数：来自当天在房间里扫码点名，
      // 不是报名数。早于签到功能的场次没有这个数，那句话里的数字仍然是口径。
      sessionN: "第 {n} 场",
      attended: "到场 {n} 人",
      // 公开只说大概到场多少人，不报签到数、不解释口径（2026-10-16）。
      estimated: "约 {n} 人到场",
      checkedIn: "签到 {n} 人",
      tuesdaySession: "Build Tuesday · 周二动手局",
      extraSession: "加场",
      attendedNote: "",
      wallTitle: "那天来了谁",
      wallTitleToday: "今天来了谁",
      wallLede: "现场签到、并且同意上墙的人。有成员卡的显示卡片，没有的显示名字和在做什么。",
      unnamed: "另有 {n} 人到场，选择不显示名字。",
      noCheckins: "这一场没有现场签到记录。",
      detailCta: "这一场的页面 →",
      backToArchive: "← 全部场次",
      detailDescription: "{title}：那天来了谁、那天的照片和问题。",
      // With that morning's own note (gallery.sessions[].note), so each
      // session page has a description of its own (SEO audit 2026-12-05).
      detailDescriptionNote: "悉尼周四 AI 聚会 Vibe Thursday · {title}：{note}",
      // ── 还没到那天 ──
      // 同一个地址在三个时态里各是一样东西：那天之前是介绍，当天是「现在谁在
      // 房间里」，之后是记录。之前第一个时态是 404，「下一场」在站上没有自己
      // 的页面——而搜索引擎和回答引擎恰恰只认「一场一页」（2026-09-18 实测：
      // ChatGPT 转述的是首页正文，Google 的活动结果要求每场有独立地址）。
      upcomingEyebrow: "下一场",
      upcomingTitle: "{date}，还没到。",
      upcomingLede: "到了那天，这一页会变成「今天来了谁」；现在它是那一场的介绍。时间、地点、流程都在下面，报名在首页。",
      upcomingCta: "报名这一场",
      // ── 大家上传的照片（/sessions/<日期>）──
      // 传上来默认不公开，主办方在后台看过才放出来。同意那一句不能省：
      // 照片里的人就是照片的一部分，没问过他们的照片这个站不放。
      photos: {
        title: "大家拍的",
        lede: "那天在场的人拍的照片，主办方看过才放上来。",
        alt: "那天现场的照片，到场的人拍的",
        uploadTitle: "那天你拍了照片？传上来",
        uploadLede: "传上来不会马上公开，主办方看过才会出现在这一页。一次最多 5 张，会自动缩小。",
        consent: "照片里认得出来的人都同意放到网上。没问过的人，请不要传他们的照片。",
        pick: "选照片",
        picked: "已选 {n} 张",
        submit: "上传",
        working: "正在上传…",
        done: "收到 {n} 张，谢谢。主办方看过之后会出现在这一页。",
        errors: {
          rate_limited: "传得太频繁了，过一个小时再试。",
          too_large: "照片太大了，换一张试试。",
          bad_type: "有一张不是照片，或者浏览器打不开它。",
          too_many_files: "一次最多 5 张。",
          queue_full: "等着审核的照片太多了，过几天再试。",
          no_consent: "请先勾选上面那一句。",
          generic: "没传上去，再试一次。",
        },
      },
      upcomingDescription: "Vibe Thursday {date}：悉尼 Chatswood，10:30 开门，10:45 开始，12:00 结束，免费。这一场还没到，报名入口在这里。",
    },

    /**
     * 作品 —— /works。
     *
     * 成员墙的第二个视图，不是第二面墙：墙的主体是人，产品只是卡上能挂的
     * 五类东西之一，而「以产品为主体」这个模型早就被否掉了——会把只来听的
     * 那批人整个挡在外面。这一页只回答一个更窄的问题：来这儿的人做出了什么。
     */
    works: {
      meta: {
        title: "作品目录：悉尼 AI 社群成员做的产品 · Vibe Thursday",
        description: "悉尼 Vibe Thursday 成员做的 AI 产品和工具：AI 智能体、自媒体、出海、电商、效率工具……已上线、内测中、已有收入的都在这里，可以按领域和阶段筛选、搜索。",
      },
      eyebrow: "作品",
      title: "这些人做出来的东西。",
      lede: "全部来自成员墙上的卡片。顺序跟墙一样——最近来过的在前面，不按做到哪一步排：卡在某个地方往往比已经上线更有的聊。",
      countLabel: "{n} 件",
      by: "来自",
      visit: "打开",
      all: "全部",
      empty: "这个阶段还没有东西。",
      emptyAll: "墙上还没有人挂产品。",
      wallCta: "看成员墙",
      // Directory (2026-11-02).
      searchLabel: "搜作品",
      searchPlaceholder: "搜名字、做什么、做的人，比如 小红书",
      searchSubmit: "搜",
      searchClear: "清除搜索",
      fieldsLabel: "领域",
      stagesLabel: "阶段",
      submitCta: "把你的作品挂上来",
      resultCount: "{n} 个作品",
      detail: {
        metaTitle: "{title}：{tagline} · Vibe Thursday 作品",
        metaTitleBare: "{title} · Vibe Thursday 作品",
        metaDescription: "{title}，{maker} 做的。{tagline}{facts}来自悉尼 AI 社群 Vibe Thursday 的作品目录，收录成员自己在做的产品和服务。",
        back: "← 所有作品",
        maker: "做的人",
        stage: "阶段",
        fields: "领域",
        link: "网址",
        visit: "打开网站",
        noUrl: "还没有公开网址，想了解可以去名片上找做的人。",
        more: "{name} 的其他作品",
        makerCta: "看 {name} 的名片",
        home: "首页",
        works: "作品",
        // A work's progress record (2026-11-02, progress.ts). Only entries the
        // maker agreed to show; a certificate links to whoever issued it.
        progress: {
          heading: "进展",
          lede: "每一条都经做的人同意才公开，按时间倒序。",
          verify: "去发证方核验",
          proof: "看证明",
          tuesdayBadge: "周二 demo",
          kinds: {
            tuesday: "周二 demo",
            launch: "上线",
            users: "用户",
            revenue: "收入",
            credential: "证书",
            note: "进展",
          },
        },
      },
    },

    claim: {
      meta: {
        title: "认领名片 · Vibe Thursday",
        description: "报过名就能认领你的成员名片。",
      },
      eyebrow: "认领",
      title: "认领你的名片",
      lede: "报过名就能认领。用报名时写的名字和微信号（或邮箱）对一下就行——资料已经按你当时写的内容预填好了，改两个字就能发布。",
      nameLabel: "报名时写的名字",
      namePlaceholder: "和报名表上一致",
      contactLabel: "微信号或邮箱",
      contactPlaceholder: "填哪个都行",
      privacy: "这两栏只用来找到你那条报名记录，不会出现在名片上，也不会公开。",
      submit: "认领",
      submitting: "查找中…",
      prefilled: "已按你在这台设备上报名时填的内容填好，直接点认领就行。",
      errorNotFound: "没找到对得上的报名记录。名字和微信号（或邮箱）要和报名时填的一字不差，括号里的备注也算。最省事的是用报名那台手机打开这一页，会自动填好；还不行就在群里找我。",
      errorRequired: "两栏都要填。",
      errorGeneric: "出错了，稍等一下再试。",
      noSignupLead: "还没报过名？",
      noSignupCta: "先报名，下周四见",
      checkedIn: "✓ 签到好了。填一下资料，就能上成员墙，也有自己的名牌二维码。",
    },

    editor: {
      meta: { title: "我的名片 · Vibe Thursday" },
      eyebrow: "我的名片",
      title: "我的名片",
      lede: "下面这些是按你报名时写的内容预填的，改成你想让别人看到的样子。除了名字全都选填，留空就不显示。",
      draftNote: "还没发布，现在只有你自己看得到。",
      liveNote: "已经在成员墙上了。",
      viewCard: "看看公开的样子",
      backToWall: "← 成员墙",
      displayName: "名字",
      handle: "主页地址",
      handlePrefix: "/members/",
      handleHint: "只能用小写字母、数字和连字符。留空我给你生成一个。",
      headline: "一句话介绍",
      headlinePlaceholder: "你是谁、在做什么，一句话",
      headlineHint: "这一句会显示在成员目录的卡片上，也是别人搜到你时看到的第一句话。",
      bio: "多说两句",
      bioPlaceholder: "选填。背景、在折腾的方向、最近在想什么都行。",
      roles: "你是哪一种",
      rolesHint:
        "可以多选。做律师、会计、补贴、合规、市场这些的选「专业服务」，屋里正好有人在找你。「先来听」也是一种，选了不丢人——这个局里听的人本来就比讲的人多。",
      lookingFor: "🔎 想找什么",
      lookingForPlaceholder: "找会 iOS 的合伙人 / 想找第一批种子用户 / 想聊聊出海支付",
      canHelp: "🤝 能帮什么",
      canHelpPlaceholder: "投过三年 Google Ads / 悉尼注册公司踩过坑",
      matchHint: "这两栏是整面墙最有用的部分。别人是靠它找到你的，不是靠你的头衔。",
      tags: "标签",
      tagsPlaceholder: "AI Agent, 出海, 小红书",
      tagsHint: "逗号分隔，最多 6 个，中英文逗号都行。尽量点下面大家常用的标签，同一种写法，别人按标签筛选才找得到你。",
      tagsSuggest: "别人在用的：",
      assets: "你的东西",
      assetsHint:
        "产品、公司业务、自媒体账号、社群、个人主页，有几个加几个，最多 8 个。一个都没有也完全可以——名片照样成立。",
      addAsset: "＋ 加一个",
      removeAsset: "删掉",
      assetKind: "类型",
      assetTitle: "名称",
      assetTitlePlaceholder: "叫什么",
      assetTagline: "一句话",
      assetTaglinePlaceholder: "它是干嘛的",
      assetUrl: "链接",
      assetUrlPlaceholder: "选填",
      assetUrlHint: "填了网址，作品目录里才有它的图标和「打开网站」按钮。还没上线、只在本地跑，空着就行，选个阶段反而更有话题。",
      assetStage: "阶段",
      assetPlatform: "平台",
      hidden: "暂时不公开",
      hiddenHint: "勾上之后名片从墙上撤下来，内容都还在，随时可以放回去。",
      saveDraft: "存草稿",
      publish: "发布到成员墙",
      update: "保存修改",
      saving: "保存中…",
      saved: "保存好了。",
      errorName: "名字不能空着。",
      errorSlug: "这个地址已经有人用了，换一个。",
      errorGeneric: "保存失败，稍等一下再试。",
      signOut: "退出",
      badgeCta: "把手机当桌牌",
      draftRestored: "恢复了你上次没保存完的修改。",
      draftDiscard: "丢弃，用已保存的版本",
      avatar: "头像",
      avatarUpload: "上传头像",
      avatarReplace: "换一张",
      avatarRemove: "去掉",
      avatarWorking: "处理中…",
      avatarHint: "会自动裁成正方形并压缩，只在你自己的卡片上显示。不传就用名字首字。",
      avatarFailed: "上传失败了，换张图或者换个浏览器再试。",
    },

    /**
     * 签到 —— /checkin。桌上的二维码打开的那一页。
     *
     * 只做一件事：找到自己的名字，点一下。不登录、不填表——报名时填过的
     * 东西这里不再问。唯一多问的一句是「今天这一场的页面上能不能出现你」，
     * 而且是用两个按钮问的，不是一个默认打勾的框：默认打勾等于没人给过的授权。
     */
    /** The Thursday / Tuesday tabs above each sign-up form (2026-11-02). */
    daySwitch: { label: "选哪一天报名", thursday: "周四 · 免费 · 来听来聊", tuesday: "周二 · 线上 · 共创会员" },

    checkin: {
      meta: { title: "签到 · Vibe Thursday" },
      eyebrow: "签到",
      title: "找到你的名字，点一下。",
      lede: "报了名的人都在这儿。名字一样的，后面带了一句在做什么。",
      count: "已到 {n} 人",
      invalidTitle: "这个码不是今天的。",
      invalidBody: "签到码只在当天有效。打开 vibethursday.com/go 找签到，或者找主办人。",
      toGo: "看本周 →",
      toMy: "查我的报名 →",
      noCodeTitle: "从 vibethursday.com/go 进来签到。",
      noCodeBody: "这一页要带上当天的码才能用。",
      done: "已签到",
      walkInCta: "找不到自己的名字？直接写名字签到 →",
      // 10-01：45 个名字，很多人翻不到自己。名单上面放一个搜索框。
      searchLabel: "搜你的名字",
      searchPlaceholder: "名字里的几个字就行",
      searchSubmit: "搜索",
      searchNone: "没找到「{q}」。可能报名时用了别的名字——直接写名字签到也行。",
      searchClear: "看全部名字",
      confirmTitle: "你是 {name}？",
      notMe: "不是我，回去重选",
      wallExplain: "今天这一场有一个公开页面，上面是今天来了谁。你可以选择出现在上面，也可以只签到。",
      wallExplainCard: "你有成员卡，上墙显示的就是那张卡。",
      wallExplainLight: "上墙显示你的名字和「在做什么」，就是报名时填的那句。",
      yesWall: "签到，并出现在今天的到场墙上",
      noWall: "只签到，不上墙",
      walkInTitle: "找不到名字，或者没报名？写名字签到。",
      walkInLede: "三格，一分钟。填完就算报了名，下周不用再填。",
      walkInName: "怎么称呼",
      walkInBuilding: "在做什么",
      walkInBuildingPlaceholder: "一句话就行，不用等做完",
      walkInWechat: "微信号（选填）",
      walkInWechatHint: "填了才能拉你进群。",
      walkInMissing: "名字得填一个。",
      doneTitle: "签到好了。",
      doneBody: "今天已到 {n} 人。",
      doneWall: "看看今天来了谁 →",
      doneHome: "回首页",
      // 签完之后按当天的规矩提醒一句：周二收门票（共创会员免费），
      // 周四免费，但到场每人在店里点一份。
      doneTuesday: "Build Tuesday 门票 {fee}。还没付的，找门口的小助理扫付款码；共创会员免费，不用付。",
      doneThursday: "记得在店里点一份饮品或简餐，这是我们和场地的约定。",
      walkInFull: "签到好了。今天的位子已经满了，门票和座位请找门口的主办人或助理。",
      oweAtDoor: "签到好了。这一场的门票还没付，请找门口的助理扫付款码，刷卡一分钟。",
      rateLimited: "点得太快了，等一分钟再试。",
      failed: "没签上，再点一次；还不行就找主办人。",
    },

    /**
     * 反馈 —— /feedback。散场之后那一页。
     *
     * 这个站知道谁报了名、谁真的来了、大家想问什么，唯独不知道那个上午好不好。
     * 这一页是那半边。
     *
     * 五格全部可以跳过，默认匿名——名字那一格是给「想让我回你」的人留的，
     * 不是给我留的。问题里不问钱也不问场地：那两件事的判断不在这个仓库里。
     */
    feedback: {
      meta: { title: "说两句 · Vibe Thursday" },
      eyebrow: "说两句",
      title: "今天这一场，你觉得怎么样？",
      lede: "六格，都能跳过，一分钟。匿名的——除非你自己在最后写下名字或微信号。",
      closedTitle: "这一场的反馈已经收完了。",
      closedBody: "每一场只收一周，到下一个周四为止。下次散场的时候会有新的码。",
      noCodeTitle: "扫散场时的那个码进来。",
      noCodeBody: "这一页要带上那一场的码才能用。",
      ratingLabel: "今天值不值得来",
      ratingLow: "不太值",
      ratingHigh: "很值",
      recommendLabel: "会不会带朋友来",
      recommendYes: "会",
      recommendMaybe: "看情况",
      recommendNo: "不会",
      bestLabel: "今天最有用的是哪一段",
      bestPlaceholder: "哪一句、哪个人、哪一段聊天——具体一点最有用",
      betterLabel: "下次可以更好的是",
      betterPlaceholder: "不用客气。写出来的才会被改。",
      nameLabel: "怎么称呼（选填）",
      nameHint: "想让我回你就填一个。不填就是匿名，也一样会被读。",
      wechatLabel: "微信号（选填）",
      wechatHint: "只在需要回你的时候用。填了名字但没留联系方式，我就回不了。",
      // 2026-11-19: an owner raising their own hand; nothing is sold from the front.
      wantsCallLabel: "想让 James 单独看看我的生意",
      wantsCallHint: "一对一单独聊。勾了要留微信号，James 会私信你约时间。",
      wantsCallNeedsWechat: "勾了「想让 James 单独看看」的话，留个微信号，不然约不上你。",
      submit: "交上去",
      doneTitle: "收到了，谢谢。",
      doneBody: "每一条都会被读。下周四见。",
      doneSession: "看看这一场都有谁 →",
      doneHome: "回首页",
      emptyTitle: "一个字都没有。",
      empty: "至少选一个、或者写一句，再交上来。",
      rateLimited: "交得太快了，等一分钟再试。",
      failed: "没交上去，再试一次；还不行就找主办人。",
    },


    /**
     * 入口 —— /go。群公告里只放这一个链接，它按日期自己换内容。
     */
    go: {
      meta: { title: "本周 · Vibe Thursday" },
      footerLink: "本周",
      eyebrow: "本周",
      titleBefore: "这周四见。",
      titleDay: "今天见。",
      titleAfter: "这一场结束了，谢谢来。",
      when: `${THURSDAY_TIME_ZH} · ${THURSDAY_HOURS.end} 结束`,
      // Build Tuesday 当天，/go 最上面那张卡（2026-10-05）。不写地址（2026-11-02）：地址只给付了钱的人看。
      sharesTitle: "今天开场分享",
      tuesdayTitle: "今天：Build Tuesday",
      tuesdayWhen: "10:30 – 12:30 · 两个案例当场拆，各自推进项目，散场前配对 · 带上电脑和充电器",
      tuesdayCheckin: "到了点这里签到",
      tuesdayCheckinLater: "10 点起这里会出现签到链接。",
      tuesdayNotSignedUp: "还没报名？现在报也来得及：",
      tuesdaySignup: "报名周二",
      // 线上周二（2026-11-10 起）：没有签到，只说时间和怎么进。
      tuesdayOnlineWhen: "10:30 – 12:00 · 线上 · 看 James 用 AI 做产品",
      tuesdayOnlineHow: TUESDAY_ONLINE.zh.howToJoin,
      keep: "存下这一页。每周都是这个链接，内容自己会换。",
      signedUp: "你报了这一场 ✓",
      // 本周问答（session-questions.ts）：场前显示候选，当天显示今天聊的。
      questionsCandidates: "本周候选问题",
      questionsVote: "在群里接龙投票，票最多的两个当天聊透。",
      questionsToday: "今天聊这几个问题",
      questionsOthers: "其他候选，会后整理好发到群里：",
      items: {
        signup: { title: "报名这一场", body: "一分钟，不收钱。" },
        signupFull: { title: "这一场座位满了，只能候补", body: "进候补名单，收到通知再来；没报上的请优先报下一场。" },
        mySignup: { title: "我报上了吗 / 改时间", body: "看自己报了哪几场，改到别的周四，或者取消。" },
        card: { title: "填我的名片", body: "让别人知道你在做什么、想找什么。" },
        cardEdit: { title: "改我的名片", body: "来之前更新一下在做什么、想找什么。" },
        members: { title: "成员墙：来的都是谁", body: "每人一张卡，看「想找什么」和「能帮什么」那两栏。" },
        wharf: { title: "看看大家想问什么", body: "答得上来的，到了找他聊十分钟。" },
        // 当天 10 点前：没有桌上的码（James 09-30 定：不放打印的码），只提醒 10 点起这里会出现签到链接。
    checkin: { title: "记得签到", body: "今天 10 点起，这里会出现签到链接，到了点一下就签上。" },
        // 活动当天 10:00–13:00 这一项变成链接（go.ts 的 checkinLinkOpen）。
        checkinOpen: { title: "签到", body: "点进去，选你的名字就签上了。" },
        // 当天的「我的名牌」：有名片的直接看名牌二维码；没有的先填资料（/badge 会自己转去 /claim）。
        badge: { title: "我的名牌", body: "有你的二维码，别人一扫就能看到你在做什么、想找什么。" },
        badgeNew: { title: "填资料，拿到我的名牌", body: "填好就上成员墙，也有自己的名牌二维码，方便大家互相认识。" },
        feedback: { title: "说两句", body: "一分钟，匿名，每一条都会被读。" },
        // 2026-10-08：改为直接预约付费的一对一咨询（与 jamesai.dev/consult 同一个价格和链接）。
        chat: { title: "一对一咨询：约 James", body: "60 分钟，$380（含 GST），咨询费可以抵扣后续的项目费用。详情见 jamesai.dev/consult。" },
        session: { title: "这一场都有谁", body: "到场墙和这一场的记录。" },
        nextSignup: { title: "报名下一场", body: "每周四上午，同一个地方。" },
      },
    },

    /**
     * 更新记录 —— /changelog。
     *
     * 这个活动像软件一样有版本号。记的是**活动本身**的变化，不是网站的提交记录：
     * 换场地、换形式、多了一个新环节 —— 来过的人能感觉到的那些。
     * 条目本体在 `src/lib/changelog.ts`。
     */
    changelog: {
      meta: {
        title: "更新记录 · Vibe Thursday",
        description: "悉尼周四 AI 聚会 Vibe Thursday 每一次变化的记录：换了场地、改了形式、网站多了什么。像软件更新一样，每一版都有版本号和日期。",
      },
      eyebrow: "更新记录",
      title: "这个活动也有版本号。",
      lede: "它一直在改。换过形式、换过场地、加过东西——下面是每一次改动，最新的在最上面。",
      current: "当前版本",
      major: "大版本",
      minor: "小更新",
      majorNote: "形态变了：新场地、新时间、或者新的进行方式。来过的人得被告知一声。",
      minorNote: "多了原本没有的东西。",
      room: "现场",
      site: "网站",
      scopeNote: "记的是活动本身，所以两边都在这儿：现场怎么跑变了什么，网站上多了什么。前者多数一行代码都没改过——它们来自每一场的跑单和复盘。",
      footerLink: "更新记录",
      versionLabel: "版本 {v} · 更新记录",
    },

    // 桌牌。首场复盘里记了一条：后到的人没写名牌，导致「不知道说话的人是谁」。
    // 手机立在桌上就解决了，不用印、不用笔、不用指定一个人管。
    badge: {
      meta: { title: "桌牌 · Vibe Thursday" },
      title: "把手机立在自己前面",
      lede: "横过来立在桌上就行。别人扫一下二维码，就能看到你的完整名片：在做什么、想找什么、能帮什么。",
      open: "打开桌牌",
      exit: "退出桌牌",
      scanHint: "扫一下看我的完整名片",
      draftWarning: "你的名片还没发布，所以这里先不放二维码，也不能生成名片图——没发布的名片，别人扫了只会看到「页面不存在」。发布之后二维码和名片图都会出现。",
      publishCta: "去发布我的名片",
      hiddenWarning: "你的名片现在没有显示在成员墙上，所以这里先不放二维码，也不能生成名片图。有疑问在群里找 James。",
      keepAwakeNote: "打开期间屏幕不会自动熄灭。",
      back: "← 我的名片",
      exportCta: "生成名片图（可发微信）",
      exportAgain: "重新生成",
      exporting: "生成中…",
      exportLongPress: "长按下面这张图，保存或直接转发。",
      exportAlt: "你的名片图，长按可保存",
      exportFailed: "生成失败了，换个浏览器再试一次。",
      checkedIn: "✓ 签到好了。",
    },

    // 全站 404。09-28 之前是 Next 默认的白底英文页，扫到没发布的名片就落在那里。
    notFound: {
      title: "这个页面不存在。",
      body: "如果你是扫名片二维码来的，这张名片可能还没发布，或者已经收起来了。",
      bodyEn: "If you scanned a member card, it may not be published yet.",
      home: "回首页",
      members: "看成员墙",
      my: "查我的报名",
    },

    // /login：用微信登录（2026-10-05）。电脑出码、手机微信扫码确认；微信里直接认人。
    // 只用服务号，不用开放平台网站应用。
    login: {
      meta: { title: "微信登录 / 注册 · Vibe Thursday" },
      eyebrow: "微信登录 / 注册",
      title: "微信登录 / 注册",
      entry: "微信登录 / 注册",
      entryHint: "报过名的自动填好；第一次来，登录后接着往下填。",
      orFill: "或者直接填写",
      firstTimeTitle: "第一次来？",
      firstTimeBody: "直接报名就行，报完这个微信就记住你了。",
      firstTimeDesktop: "第一次来的话，不用扫码，直接在电脑上填报名表就行。",
      firstTimeCta: "去报名",
      linkedBeforeTitle: "之前报过名？",
      bindTitle: "绑定这个微信？",
      bindBody: "这个浏览器记得你是 {name}。绑定之后，换手机、或者在电脑上扫码，都能直接认出你。",
      bindCta: "绑定到 {name}",
      bindEntry: "绑定微信，换手机也能认出你 →",
      bindDone: "绑定好了。",
      desktopLede: "用手机微信扫一下，在手机上选出二维码下面的数字，这台电脑就登录了。之后报名不用再填名字和微信号。",
      qrWaiting: "用手机微信扫码，然后在手机上选出这个数字：",
      qrExpired: "二维码过期了。",
      qrRefresh: "换一个二维码",
      qrDone: "登录成功，正在跳转…",
      qrError: "二维码没生成出来，刷新页面再试一次。",
      startCta: "用微信登录",
      startLede: "在微信里打开时，点一下就能认出你。",
      recognizedTitle: "已用微信登录",
      recognizedAs: "✓ {name}",
      continue: "继续",
      notMe: "不是我",
      linkTitle: "第一次用微信登录",
      linkLede: "填一次报名时用的名字和微信号，就关联上之前的报名。以后在微信里打开、或者在电脑上扫码，都会直接认出你。",
      name: "名字（和报名时一样）",
      wechat: "微信号",
      wechatHint: "填报名时写的那个。微信号在：微信 → 我 → 头像右边「微信号：」后面那串；报名时填的是手机号，就填手机号。",
      linkSubmit: "连上我的报名",
      linkedOk: "连上了。以后在微信里打开会直接认出你。",
      notSignedUp: "还没报过名？先去报名，报完就连上了。",
      signupCta: "去报名",
      qrConfirmTitle: "在电脑上登录？",
      qrConfirmBody: "只在你自己刚扫了电脑上的码时才选。别人发来的链接，不要选。",
      qrPinPrompt: "电脑屏幕上二维码下面的数字是哪个？点它就登录：",
      qrConfirmAs: "登录为：{name}",
      qrConfirm: "确认登录",
      qrDoneTitle: "电脑上已经登录了",
      qrDoneBody: "可以回到电脑了。",
      needWechatTitle: "请用手机微信扫码",
      needWechatBody: "这个二维码要在微信里打开才能确认登录。",
      // 手机浏览器（不在微信里）：没法调起微信登录，引导到微信里打开（2026-10-27）。
      phoneTitle: "在微信里打开，就能直接登录",
      phoneBody: "手机浏览器里没法用微信登录，这是微信那边的限制。复制下面的链接，发到微信里（比如发给「文件传输助手」），在微信里点开，会自动认出你。",
      phoneCopy: "复制链接",
      phoneCopied: "已复制，去微信里粘贴打开",
      phoneCopyFailed: "没复制成功，长按上面的链接手动复制",
      orMy: "也可以用名字和微信号查：",
      orMyLink: "查我的报名",
      errors: {
        rate: "试太多次了，过一会儿再来。",
        wechat: "微信那边没认出来，点「用微信登录」再试一次。",
        notfound: "没找到这个名字和微信号的报名。名字要和报名时一模一样；还没报过名的话，先去报名。",
        name: "这个微信号报名时用的名字是「{h}」开头的，换成那个名字试试。",
        unlinked: "这个微信还没连上报名，先填一次名字和微信号。",
        expired: "二维码过期了，在电脑上换一个再扫。",
        pin: "选错了，这个二维码已经作废。在电脑上换一个再扫。",
        failed: "出错了，稍后再试。",
      },
    },

    // /tuesday：Build Tuesday（周二动手局）。2026-10-04 定：周四太挤，给在做东西的人
    // 单开一个上午。2026-11-05 James 定：11-10 起改线上，形式是「看 James 做产品」，
    // 10:30–12:00，不再卖单次票，共创会员（599 一期 4 周）和导师团参加。
    // 没有会议链接：每周二开始前拉临时微信群，Zoom 链接发在群里。
    tuesday: {
      meta: {
        title: "Build Tuesday · 周二动手局 · Vibe Thursday",
        description: "Build Tuesday 每周二线上，10:30–12:00（悉尼时间）：看 James 用 AI 现场做一个真实的产品，也讲哪些产品能赚钱、为什么。共创会员和导师团参加，没有单次票。Vibe Thursday 的姊妹场。",
      },
      eyebrow: "Build Tuesday · 周二动手局",
      title: "每周二线上，看 James 用 AI 做一个产品。",
      lede: "一个上午，线上。James 拿一个真实的产品从头做，边做边讲；也讲为什么有的产品能赚钱、有的不能。共创会员和导师团参加。",
      chips: [`每周二 ${TUESDAY_ONLINE.start}–${TUESDAY_ONLINE.end}`, TUESDAY_ONLINE.zh.where, "共创会员参加", "4 周一期"],
      cta: "报名周二",
      ctaMember: "办共创会员 →",
      sceneAlt: "往期活动现场：一张长桌，大家打开电脑做东西（现场照片转绘，人物已替换）",
      factsTitle: "时间、地点和怎么参加",
      facts: [
        { label: "时间", value: `${TUESDAY_ONLINE.start}–${TUESDAY_ONLINE.end}（悉尼时间），只开上午` },
        { label: "地点", value: `${TUESDAY_ONLINE.zh.where}。${TUESDAY_ONLINE.zh.howToJoin.replace(/。$/, "")}` },
        { label: "谁能来", value: "共创会员（599 澳元一期 4 周）和导师团；没有单次票" },
        { label: "报名", value: "前一天晚上 8 点截止，好提前拉群" },
      ],
      whoTitle: "给谁",
      who: [
        "想自己用 AI 做产品的人：看一遍完整的过程",
        "在做东西、卡在某一步的人：看同样的问题怎么过",
        "做生意的老板：看懂一个产品怎么做出来、钱从哪来",
      ],
      formatTitle: "一个上午：看 James 做产品",
      format: [
        { time: "10:30–10:40", title: "今天做什么", body: "James 说今天要做的产品：给谁用、解决什么、打算怎么收钱。" },
        { time: "10:40–11:40", title: "现场做", body: "用 AI 从头做，边做边讲每一步为什么这么做。有问题直接在聊天框里问。" },
        { time: "11:40–12:00", title: "为什么能赚钱", body: "拆一两个真实的产品：哪些能赚钱、为什么；再答大家的问题。" },
      ],
      stickyLabel: "周二线上 · 共创会员参加",
      memberUpsell: {
        title: "想来周二？办共创会员",
        body: "599 澳元一期 4 个周二，一次付清，不会再扣款。4 周够做出一个产品，日期写在共创会员页上。",
        cta: "了解共创会员",
      },
      // 周二还是周四（2026-10-19）：很多人不知道该来哪天，周二页也放对比表。
      compareTitle: "来周二还是周四？",
      compareUnsure: "拿不准就先来周四：免费，线下，先认识大家；想看一个产品从头到尾怎么用 AI 做出来，再办共创会员来周二。",
      thursdayNote: "周四照常在 Chatswood 线下办，同一周的周二和周四可以都报。",
      thursdayLink: "看周四的 Vibe Thursday",
      signupTitle: "报名",
      signupLede: "共创会员和导师团报名，前一天晚上 8 点截止。开始前我会把你拉进当天的临时微信群，Zoom 链接发在群里。还不是会员的，先办共创会员。",
      signupLedeTrial: "前一天晚上 8 点截止。开始前我会把你拉进当天的临时微信群，Zoom 链接发在群里。",
      // 2026-11-06：第一期第一个周二开放试听，非会员也能报；报名表「带一个需求」用来挑当天现场做什么。
      trialNote: "{date}开放试听，不是会员也能来：在这里报名时选这一天，选「带一个需求」写一句你最想让 AI 帮你做掉的事，我从里面挑一个现场做。开课前拉你进临时群。",
      noSession: "这一场已经结束了。下一场定了日子会放在这里。",
    },

    // 查 / 改 / 取消我的报名。09-28 一下午群里六七个人问「我报上了吗」「报错周四了怎么改」，
    // 网站两件都做不到：场次只能加不能减，也没有地方看自己报了哪几场。
    my: {
      meta: { title: "我的 · Vibe Thursday" },
      eyebrow: "我的",
      title: "报了哪几场、我的名片、我的身份，都在这一页。",
      lede: "填报名时用的名字和微信号，就能看到你报了哪几场，也能改时间、取消、写名片。",
      nameLabel: "名字",
      wechatLabel: "微信号",
      wechatHint: "照报名时填的原样输入，大小写无所谓。",
      lookup: "查我的报名",
      notFound: "没查到。名字和微信号要跟报名时填的一样——还是查不到的话，在群里找 James。",
      nameMismatch: "这个微信号报过名，但名字对不上。你报名时填的名字是「{hint}」这样开头结尾的——可能是英文名或者网名，照那个填就行，大小写和空格无所谓。",
      rateLimited: "查得太频繁了，过一会儿再试。",
      expired: "这个页面过期了（2 小时有效），重新查一下就行。",
      hello: "{name}，你报的场次：",
      booked: "已报上",
      waitlisted: "候补第 {n} 位",
      waitlistNote: "候补要收到 James 的通知再来；没收到的话，请改到下一个周四。",
      // Build Tuesday's fee (2026-10-14): what this row still owes, if anything.
      feeMember: "免费",
      feeDue: "需转账 {amount}",
      feeClaimed: "已说转账，等核对",
      feePaid: "已付",
      feePay: "去付款",
      // 共创会员标识与「加订聚餐」（2026-10-19）。
      memberBadge: "共创会员",
      // 2026-11-02: /my is the one "mine" page — sign-ups, card and identity.
      rolesTitle: "我的身份",
      roleMentor: "导师团",
      roleVolunteer: "志愿者",
      roleBuilder: "共建者",
      roleNone: "普通报名。来周二做项目、定下一起做的，主办人会把你标成共建者。",
      cardTitle: "我的名片",
      cardPublished: "已经在成员墙上。",
      cardDraft: "写了草稿，还没公开。",
      cardNone: "还没有名片。写一张，别人才知道你在做什么、想找什么。",
      cardView: "看我的名片",
      cardEdit: "改名片 / 公开",
      cardCreate: "写我的名片",
      dinnerAddTitle: "散场后留下聚餐：{price} 澳元含 GST，一道主菜 + 一杯咖啡",
      dinnerAddPick: "选主菜",
      dinnerAddCta: "加订聚餐，去付款",
      dinnerPending: "聚餐座位待付款",
      dinnerPaid: "聚餐已付，主菜：{dish}",
      dinnerWaitlisted: "聚餐席位已满，你在候补名单上",
      doneDinnerWaitlist: "{date} 的聚餐席位已满，已把你放进候补名单，有空位会微信通知你。",
      none: "你现在没有报以后的场次。",
      past: "以前报过 {n} 场。",
      cancel: "取消这一场",
      cancelConfirm: "确认取消",
      moveLabel: "改到",
      moveSubmit: "改",
      addTitle: "再报一场",
      addLabel: "选一个周四",
      addSubmit: "报这一场",
      doneCancel: "已取消 {date}。",
      // 改期时原来那一场让出去（2026-11-02 起同一周的周二周四可以都报，这里只剩改期）。
      doneGave: "改期前报的 {date} 已经取消，位子让给了别人。",
      doneBooked: "报上了：{date}。",
      doneWaitlist: "{date} 的座位满了，你在候补第 {n} 位——收到通知再来，没收到的话请改到下一场。",
      failed: "没改成，再试一次；还不行就在群里找 James。",
      goHint: "地址、当天流程和签到都在 vibethursday.com/go。",
      another: "查另一个人",
      meLink: "改时间或者取消 →",
      remembered: "这台手机记得你，下次打开直接看到。",
      forget: "不是你？点这里",
      validFor: "这个页面 2 小时内有效，过了重新查一下。",
    },

    /**
     * 手机投屏。房间没有投影仪，所以每个人的手机就是屏幕。
     *
     * 两句话在这里比在别处重要：`previewHint` 是全站唯一一句会改变演示者做幻灯片
     * 方式的话，`rotate` 是竖屏手机上把 16:9 看清楚的唯一办法。
     */
    deck: {
      meta: { title: "投屏 · Vibe Thursday" },
      viewerMeta: { title: "跟着看 · Vibe Thursday" },

      title: "投到大家手机上",
      lede: "房间里没有投影仪。把幻灯片传上来，念一下房间号，你翻页，桌上每个人的手机跟着翻。",

      codeLabel: "房间号",
      scanHint: "扫码跟着看",
      orOpen: "或者打开",

      add: "选 PDF 或图片",
      addHint: "Keynote / PPT / Google Slides / Figma 都是一键导出 PDF——传 PDF 最省事，一个文件、顺序天然是对的。截图和导出的图片也收，多选时按文件名排序。",
      reading: "正在读 PDF…",
      adding: "上传中 {done}/{total}…",
      slideCount: "{n} 页",
      clear: "清空重传",
      clearConfirm: "把这份幻灯片全部删掉？房间号不变，二维码还能用。",
      empty: "还没有幻灯片。",

      preview: "大家手机上是这样",
      previewHint: "这就是手机上的真实大小。看不清就回去把字放大——一页只讲一件事，比什么都管用。",

      start: "开始演示",
      exit: "退出演示",
      page: "{n} / {total}",
      viewers: "{n} 台手机跟着",
      viewersNone: "还没有人扫码",
      keepAwakeNote: "演示期间屏幕不会自动熄灭。",

      failed: "这一页没传上去，再试一次。",
      tooLarge: "这张图太大了，换一张。",
      badType: "只收 PDF / JPG / PNG / WebP。",
      badFile: "这个文件读不出来。如果是 PDF，换个方式重新导出一次试试。",
      tooMany: "最多 {n} 页。",

      prev: "上一页",
      next: "下一页",
      follow: "回到演示者",
      following: "跟随中",
      waiting: "等演示者上传幻灯片…",
      ahead: "演示者还没翻到这一页",
      rotate: "转 90°",
      rotateBack: "转回来",
      readHint: "看不清就按「转 90°」，或者双指放大。",
      notFound: "没有这个房间。房间号是不是听错了？",
    },

    /**
     * 分享者交稿（2026-11-19，speak.ts）。被选中开场分享的人，周四前在这里交四问和幻灯片，
     * 可以请 AI 按固定的五条看一遍。AI 只给意见，不决定谁上。
     */
    speak: {
      meta: { title: "交稿 · Vibe Thursday" },
      invalid: "这个链接打不开了：可能已经过了那一场，或者你这周没有排上分享。有问题直接微信问 James。",
      eyebrow: "开场分享 · 交稿",
      title: "{date} 的开场分享",
      themeLabel: "本周主题",
      themeNone: "主题还没定，定了会写在这里。先按「你那一行交给 AI 的一件事」准备。",
      greeting: "{name}，谢谢你来分享。下面四条是这周每位分享者都要做到的：",
      rules: [
        "扣题：讲本周主题下，你那一行哪一步交给了 AI、省了多少。",
        "四问都答：以前怎么做、交给 AI 后的真数字、试过不行的、同行能不能照抄。数字要是你自己的。",
        "放真截图：真实的界面和结果，不要「对话示意」。",
        "台上不推销：想合作的，散场后私聊，主持人讲完会替你说一句。",
      ],
      questionsTitle: "四问",
      fields: {
        before: { label: "以前怎么做", placeholder: "这件事以前谁做、怎么做、要多久……" },
        numbers: { label: "交给 AI 后的真数字", placeholder: "从几小时到几分钟、一个月省多少……写你自己量出来的" },
        failed: { label: "试过不行的", placeholder: "哪些试过没走通，为什么" },
        copyable: { label: "同行能不能照抄", placeholder: "同一行的老板明天能不能照着做？卡在哪？" },
      },
      save: "保存",
      saving: "保存中…",
      saved: "已保存",
      saveFailed: "没保存上，再试一次。",
      slidesTitle: "幻灯片",
      slidesLede: "传上来的幻灯片就是周四当天的「手机同步翻页」房间：大家扫码用手机看，你翻页，不用等投屏。",
      slidesTextNote: "AI 只读得到 PDF 里的文字，读不了图片。全是截图的幻灯片，AI 只按四问来看。",
      presenterLink: "当天用这个链接翻页（换手机也能打开）：",
      slidesUnavailable: "幻灯片房间现在打不开，刷新一下试试。四问照样可以先写。",
      reviewTitle: "请 AI 看一下",
      reviewLede: "按上面四条看一遍，每条给一句改法。只是意见，不决定你上不上；改完可以再看。",
      reviewDisclosure: "点了之后，四问和幻灯片里的文字会发给 AI 服务商（DeepSeek）处理。",
      reviewButton: "保存并请 AI 看一下",
      reviewing: "AI 在看，十几秒…",
      reviewOff: "AI 预审现在没开，直接交稿就行。",
      reviewLeft: "这一场还能看 {n} 次。",
      reviewUsedUp: "这一场的次数用完了。四问和幻灯片照样会保存。",
      reviewSpent: "今天全站的 AI 次数用完了，明天再试，或者直接交稿。",
      reviewFailed: "AI 这次没给出结果，过一会儿再试。",
      reviewEmpty: "先写几句四问再请 AI 看。",
      reviewAt: "上次看的结果",
      reviewStale: "你在这之后改过稿子，可以再看一次。",
      verdict: { ok: "可以讲", fix: "建议改一改" },
      items: {
        theme: "扣题",
        questions: "四问和真数字",
        pitch: "推销味",
        conflict: "和社群、课程有没有冲突",
        plain: "老板听不听得懂",
      },
    },
  },

  en: {
    htmlLang: "en-AU",
    meta: {
      // 2026-12-04: "sydney ai meetup" is what people type (live check: not in
      // Google's first 20 for it, while the Luma listing ranked #4), and from
      // February the mornings are open to English speakers (James 2026-12-03).
      title: "Vibe Thursday · Sydney AI Meetup · Thursday mornings",
      description:
        "A weekly in-person AI meetup in Sydney since August 2026, on Thursday mornings: Chinese-speaking business owners and builders talking over coffee about how they use AI and where they are stuck. English speakers welcome. Ticketed from 18 February 2027.",
    },

    nav: {
      brand: "Vibe Thursday",
      cta: "Join Thursday",
      ctaTuesday: "Join Tuesday",
      ctaTickets: "Tickets",
      my: "Mine",
      members: "Members",
      wharf: "The Wharf",
      works: "Works",
      play: "Play",
      sessions: "Sessions",
      blog: "Blog",
      class: "Class",
      tuesday: "Tuesday",
      member: "Membership",
      guide: "How it works",
      groupEvents: "Events",
      groupCommunity: "Community",
      groupMore: "More",
      about: "What this is",
      schedule: "Run of show",
      support: "Costs",
      menu: "Menu",
      siteMap: "Site map",
      skip: "Skip to content",
      language: "Language",
    },

    hero: {
      eyebrow: "SYDNEY · EVERY THURSDAY",
      title: "Vibe Thursday",
      subtitle: "Sydney · every Thursday morning",
      lede: "A table of people who build things, over coffee, talking about what they are doing with AI and where they are stuck. Got something to show? Go ahead. Only want to listen? Also fine.",
      facts: [
        { label: "When", value: "Thursdays · doors 10:30am, starts 10:45am", href: null, linkLabel: null },
        {
          label: "Where",
          value: `${VENUE.name} · ${VENUE.addressLocality}`,
          href: VENUE_MAPS_URL,
          linkLabel: `${VENUE_SHORT_ADDRESS} →`,
        },
        {
          label: "Cost",
          value: "10 December is free, just order a drink",
          href: "/support",
          linkLabel: "What running it costs →",
        },
      ],
      nextPrefix: "Next · ",
      breakNote: "10 December is the last one this year, and free. Paused from 15 December to 15 February. Back on 18 February 2027 as a small-table coffee chat: $39 including one drink and a snack, venue provisionally Vogue Cafe, Darling Harbour.",
      ticketCta: "Get tickets from 18 February →",
      capacityFull: "The next one's 40 seats are taken; signing up joins the waitlist — if you are not booked, please pick the following week",
      goLink: "Everything for this week is here: vibethursday.com/go →",
      cta: "Sign up for the next one",
      stickyLabel: "Thursday mornings · free",
      sceneAlt: "A Thursday morning: a long table, laptops open (redrawn from a photo, faces replaced)",
      titleLine: "Vibe Thursday",
      inkLine: "Sydney's AI morning, every Thursday.",
      ledePre: "People who run businesses and build things, ",
      ledeMark: "talking over coffee about how they use AI",
      ledePost: ". Only want to listen? Also fine.",
      ticketButton: "Tickets from 18 Feb",
    },

    live: {
      eyebrow: "01 The room",
      titleLine: "Every morning left a few pictures.",
      inkLine: "Faces redrawn by hand.",
      stats: { sessions: "Thursdays so far", cards: "member cards", questions: "questions on the Wharf" },
    },

    tickets: {
      eyebrow: "Tickets",
      titleLine: "From 18 February, Thursdays are ticketed.",
      inkLine: "One ticket, one drink, one snack.",
      points: [
        { title: "A$39", body: "Includes a drink and a snack. Time and place as on the ticket page." },
        { title: "Just an email", body: "Bought on a ticketing site with your email. No account." },
        { title: "Refund or transfer", body: "Full refund up to 7 days before; inside 7 days, transfer it to someone." },
      ],
      refundLink: "Refund policy",
      stickyLabel: "Thursdays from 18 Feb",
    },

    value: {
      eyebrow: "02 What AI can do for you",
      titleLine: "No more ~~figuring it out alone~~.",
      inkLine: "See what AI [[actually did]] for others' businesses.",
      lede: "Each Thursday has one theme, built around a problem many of us share. Two or three members show how they really use AI: the situation and the result. When it comes round, say what line of work you're in, and bring your question.",
      items: [
        { title: "Find [[more customers]] with AI", body: "No time for content, ads getting dearer, enquiries answered too slowly. See which step others have handed to AI.", scene: "scene-3" },
        { title: "[[Save hours]] with AI", body: "Quotes, spreadsheets, paperwork, customer questions: which repetitive work AI can take today, and which it can't yet.", scene: "scene-4" },
        { title: "Built it? Now [[sell it]]", body: "Made an app or a small tool with AI? Next come the first users. Hear the real route from people who've done it.", scene: "scene-2" },
      ],
    },

    paths: {
      eyebrow: "03 Four ways in",
      title: "Which one are you?",
      items: [
        {
          key: "thursday",
          tag: "First time? Start here",
          title: "Drop in on a Thursday",
          body: "Thursday mornings. 10 December is free, ticketed from February. Grab a coffee and hear what people are building with AI. You don't have to present; when it comes round, just say what line of work you're in.",
          cta: "Join Thursday",
          href: "#signup",
          scene: "scene-3",
        },
        {
          key: "tuesday",
          tag: "",
          title: "Watch James build",
          body: "Tuesday mornings, online: watch James build a real product live with AI, and hear which products make money. For members.",
          cta: "See Tuesday",
          href: "/tuesday",
          scene: "scene-5",
        },
        {
          key: "class",
          tag: "",
          title: "Learn it properly",
          body: "The Australia AI bootcamp: a full day on Sunday 13 December, making videos and content with AI.",
          cta: "See the class",
          href: "/class",
          scene: "class-1",
        },
        {
          key: "boss",
          tag: "",
          title: "I run a business",
          body: "Find out what AI should do first in your line of work. Tell us your trade and the one job you want AI to take, and James will tell you what owners in your trade are doing with it. (Form in Chinese.)",
          cta: "Tell us your trade",
          href: "/boss",
          scene: "scene-4",
        },
      ],
    },

    howto: {
      eyebrow: "04 Your first time",
      title: "Three steps. Nothing to prepare.",
      steps: [
        { title: "Sign up", body: "Just your name and WeChat ID, about a minute. It only tells us how many seats to book." },
        { title: "Come along on Thursday", body: "Doors at 10:30am. Order a drink at the bar and check in at vibethursday.com/go." },
        { title: "Sit down, listen, ask anything", body: "Starts 10:45am, ends at noon. When it comes round to you, say what line of work you are in; the rest of the time, listen and ask anything." },
      ],
      scheduleFold: "See the full run of show",
      rulesFold: "The five rules",
    },


    who: {
      eyebrow: "Who it is for",
      title: "Anyone actually building with AI, or seriously about to start.",
      groups: [
        "Business owners who want AI to bring in customers or save staff time — hospitality, property, e-commerce, trade, any industry",
        "Lawyers, accountants, grant and compliance people — serving those fields, or rebuilding them with AI",
        "Team leads getting AI into real workflows",
        "Engineers, PMs, designers, marketers",
        "Indie developers",
        "AI startup founders and their teams",
        "Creators: newsletters, podcasts, video, social",
        "Freelancers and digital nomads",
      ],
      note: "\"Building\" is not limited to software — a content pipeline, an automation, a prompt system, an ad playbook all count. It does not have to be finished, and it does not have to be good.",
    },

    schedule: {
      eyebrow: "Run of show",
      // Kept coarse on purpose, mirroring zh: only the doors, the start and
      // the noon finish are promises.
      title: "Roughly how the morning goes.",
      slots: [
        {
          time: "10:30am",
          title: "Doors · order · check in",
          note: "Order and pay at the counter on your way in, check in at vibethursday.com/go, and sit anywhere. The venue does not open before 10:30.",
        },
        {
          time: "10:45am",
          title: "One line each: your line of work",
          note: "We go round the room, about ten seconds each: what line of work you are in, and what takes up most of your time. After one round, everyone knows which industries are here.",
        },
        {
          time: "From about 11:00am",
          title: "Real uses, industry by industry",
          note: "One topic a week. One or two members show how AI is actually used in their line of work: what it saves, and what did not work. The rest of the time is for questions and finding people in your field.",
        },
        {
          time: "12:00pm",
          title: "Wrap up · a quick rating",
          note: "Scan the code before you leave and take thirty seconds to rate the morning. We finish on time at noon.",
        },
      ],
    },

    gallery: {
      eyebrow: "The room",
      title: "A few shots from every session.",
      lede: "The photos here are redrawn, with faces replaced, to protect the people who came. This is the latest session — open it for everything from that morning; every earlier one is in the full record below.",
      archiveCta: "The full record of each session",
      sessions: [
        {
          date: "2026-08-06",
          title: "Session one",
          note: "26 signed up, 18 to 20 turned up, from indie developers to lawyers, accountants and business owners.",
          photos: [
            { src: "/photos/session-01-1", alt: "The first session, a long table full of people", width: 1200, height: 900 },
            { src: "/photos/session-01-2", alt: "The Darling Harbour side, someone talking about what they are building", width: 1200, height: 900 },
            { src: "/photos/session-01-3", alt: "Another angle on the room", width: 1200, height: 900 },
            { src: "/photos/session-01-4", alt: "The venue before anyone arrived", width: 1200, height: 900 },
          ],
        },
        {
          date: "2026-08-13",
          title: "Session two",
          note: "35 signed up, around 30 turned up. People carried on downstairs for another hour after we wrapped, and the ones who stayed for lunch kept going into the afternoon.",
          photos: [
            { src: "/photos/session-02-1", alt: "The venue before anyone arrived, a long table along the windows over Darling Harbour", width: 1600, height: 900 },
            { src: "/photos/session-02-2", alt: "Session two, around thirty people along the table by the windows", width: 1600, height: 903 },
            { src: "/photos/session-02-3", alt: "A fruit platter on the table, a row of people down the length of it", width: 978, height: 1304 },
            { src: "/photos/session-02-4", alt: "Coffee, a croissant and a single white rose on the table", width: 1200, height: 1600 },
          ],
        },
        {
          date: "2026-08-20",
          title: "Session three",
          note: "21 signed up, a little over 20 turned up. Four tables this time — growth and business, B2B, B2C, and hands-on AI. You picked one on the way in, and took another if the one you wanted was full.",
          photos: [
            { src: "/photos/session-03-1", alt: "A fruit platter, bread and a white rose on the table, people talking behind it", width: 1448, height: 1086 },
            { src: "/photos/session-03-2", alt: "Session three, the long table full on both sides, someone standing at the far end", width: 1600, height: 900 },
            { src: "/photos/session-03-3", alt: "Another angle on the table, Darling Harbour through the windows", width: 1600, height: 900 },
            { src: "/photos/session-03-4", alt: "Looking down the table from the other end, a row of people along the windows", width: 1600, height: 900 },
            { src: "/photos/session-03-5", alt: "The far end of the table, two people talking by the bar", width: 1600, height: 900 },
            { src: "/photos/session-03-6", alt: "Around the end of the session, some still seated, some standing by the bar", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-08-27",
          title: "Session four",
          note: "20 signed up, 18 turned up. Three people opened by showing what they are building — one with a few shipped apps and a growth problem, one who has replaced most of his agency with agents. Four tables after that, and fifteen of us went to lunch together.",
          photos: [
            { src: "/photos/session-04-1", alt: "Around half past ten, people arriving, tables not yet full behind them", width: 1600, height: 900 },
            { src: "/photos/session-04-2", alt: "The long table along the windows over Darling Harbour, a conversation already going in the corner", width: 1600, height: 900 },
            { src: "/photos/session-04-3", alt: "Another angle on the same room, the row by the windows filling up", width: 1600, height: 900 },
            { src: "/photos/session-04-4", alt: "The corner booth, a few people gathered around one laptop", width: 1600, height: 900 },
            { src: "/photos/session-04-5", alt: "A group standing and talking before the start, two laptops open on the table beside them", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-09-03",
          title: "Session five",
          note: "22 signed up. The opening talk was on building an audience — how to make content that keeps bringing people in. After that each table carried on by itself until noon.",
          photos: [
            { src: "/photos/session-05-1", alt: "Quarter past ten, the early arrivals already seated at the small tables by the windows, Darling Harbour outside", width: 1600, height: 900 },
            { src: "/photos/session-05-2", alt: "Past the curtain, two tables with a few people at each, water through the glass", width: 1600, height: 900 },
            { src: "/photos/session-05-3", alt: "Around half past ten, the tables by the windows full, someone standing at the glass talking", width: 1600, height: 900 },
            { src: "/photos/session-05-4", alt: "Another angle on the same room, tables running the length of the windows", width: 1600, height: 900 },
            { src: "/photos/session-05-5", alt: "Looking past the column, every small table taken", width: 1600, height: 900 },
            { src: "/photos/session-05-6", alt: "The row of small tables by the windows, coffee cups and glasses on them", width: 1600, height: 900 },
            { src: "/photos/session-05-7", alt: "Someone standing at a table talking, the rest sitting around listening", width: 1600, height: 900 },
            { src: "/photos/session-05-8", alt: "Eleven o'clock, each table deep in its own conversation, Darling Harbour outside", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-09-10",
          title: "Session six",
          note: "19 signed up; counting from the photographs, a little over twenty came. The structure changed this time. Two demos to open — a map-based app for real-estate agents, and one person's experience of cutting social video with AI — then a Q&A the whole room answered together. That morning's question: in the AI era, should an ordinary person go deeper on one skill or broader across several? The last half hour was left for meeting people.",
          photos: [
            { src: "/photos/session-06-1", alt: "The long table by the windows, every seat taken, Darling Harbour outside", width: 1600, height: 2133 },
            { src: "/photos/session-06-2", alt: "From the far end of the long table, a whole row of people along the glass", width: 1600, height: 2133 },
            { src: "/photos/session-06-3", alt: "The long table from close up, the bar's bottle shelves at the far end", width: 1600, height: 2133 },
            { src: "/photos/session-06-4", alt: "Another angle on the long table, columns and floor-to-ceiling glass, someone talking", width: 1600, height: 2133 },
            { src: "/photos/session-06-5", alt: "A few people standing at the bar, talking", width: 1600, height: 2133 },
            { src: "/photos/session-06-6", alt: "A small table by the windows, a few people around it, water outside", width: 1600, height: 2133 },
            { src: "/photos/session-06-7", alt: "People standing by the bar in conversation, the bottle shelves overhead", width: 1600, height: 2133 },
            { src: "/photos/session-06-8", alt: "After it ended, a group walking outside, a glass-fronted building behind them", width: 1600, height: 2133 },
            { src: "/photos/session-06-9", alt: "The same group on the way to lunch", width: 1600, height: 2133 },
            { src: "/photos/session-06-10", alt: "Three people at a small table, one of them mid-gesture", width: 1600, height: 2133 },
          ],
        },
        {
          date: "2026-09-17",
          title: "Session seven",
          note: "First one since the move to Chatswood: a glass room, vines overhead, the street outside. 20 signed up and about 17 came. Three talks and then a Q&A. A team doing GEO on what changes when AI search leaves only three to five recommendation slots and the long tail disappears; an AI startup founder on FDE, and on earning a client's trust one small project at a time, a few hundred to a few thousand dollars each; a researcher on how a company is supposed to manage a few hundred agents, which nobody has an answer to yet. The Q&A's three questions: how someone without a technical background gets into AI; why a boss who already uses AI would pay someone else to build with it; and where a bricks-and-mortar business that has not even gone digital should start.",
          photos: [
            { src: "/photos/session-07-1", alt: "The long table in the glass room, vines overhead, laptops, menus and coffee on the table", width: 1600, height: 900 },
            { src: "/photos/session-07-2", alt: "From the far end of the long table, a row of people along the wooden bench, the street outside", width: 1600, height: 900 },
            { src: "/photos/session-07-3", alt: "Someone standing at the table talking, the rest seated and listening, the building across the road through the glass", width: 1600, height: 900 },
            { src: "/photos/session-07-4", alt: "A row of people on the bench against the glass wall, agaves outside", width: 1600, height: 900 },
            { src: "/photos/session-07-5", alt: "One person on her feet talking, the whole table turned towards her", width: 1600, height: 900 },
            { src: "/photos/session-07-6", alt: "A small table in the corner, four people around one laptop", width: 1600, height: 900 },
          ],
        },
        {
          date: "2026-09-24",
          title: "Session eight",
          note: "The theme was AI and getting customers. Two talks, a long Q&A, then a round of introductions. Someone who builds websites and workflows for business owners, on why a high-value service can only be won through long conversations, and why an ad platform's built-in AI is never quite on the advertiser's side; a student founder on how winning customers differs between individuals, government and companies, and on first finding the one person inside an organisation who will speak for you. The Q&A went from how much control to hand an AI that runs your ads, and how a small company starts on GEO from nothing, to the risks of mass-generating articles, why AI-written posts backfire in online communities, and why selling to government takes so long. The longest discussion began with whether cloning a two-sided marketplace still works, and ended up on Australian tradies: they are not short of customers, they are short of hands — their calendars are already full. One person in the introductions had asked ChatGPT that morning what AI events were on in Sydney, and been sent here.",
          photos: [
            { src: "/photos/session-08-1", alt: "The whole glass room under the vines, people along both sides of the long table, a round wooden table in the foreground", width: 1600, height: 1200 },
            { src: "/photos/session-08-2", alt: "A row of people on the bench along the glass wall, the street and agaves outside, a backpack on the table in front", width: 1600, height: 900 },
            { src: "/photos/session-08-3", alt: "A tall shot under the vines and string lights: one person standing in the middle of the room talking, everyone around seated and listening", width: 1600, height: 2133 },
            { src: "/photos/session-08-4", alt: "Someone standing at the bar end talking, the table turned to listen, one of them with a laptop open", width: 1600, height: 900 },
            { src: "/photos/session-08-5", alt: "During the Q&A, someone on their feet across the table, a table of people with cups turned towards them, greenery outside", width: 1600, height: 900 },
            { src: "/photos/session-08-6", alt: "The room from another corner: someone on the bench at the left looking at a phone, stools and round tables in front", width: 1600, height: 1200 },
          ],
        },
        {
          date: "2026-11-05",
          title: "Session fourteen",
          note: "The theme was AI employees: handing one whole job to AI. Two talks, then a demo and a Q&A. Someone who runs an outsourcing business on giving customer email to an AI assistant: it drafts the replies, books the meetings and sends a reminder when a promised time comes due, while a person checks and decides. Someone who built a spelling-practice app on running short videos with AI, from finding topics, writing scripts, voice-over and assembly to two AIs reviewing each cut, then posting to five platforms on schedule; a person only says yes or no at two points, and the lessons were that machines move too fast, products get shoehorned in, and templates wear thin. The demo showed a hit music video used as a template for AI to remake in another city, and that morning's photos already cut into a short event video before anyone had left. The Q&A went from how a service becomes a product and why AI video means rerolling, to whether the next AI will make what you build obsolete and how not to be beaten by competitors, and ended on running ads with AI: creative, testing and review can all be handed over, but it needs time and a budget.",
          photos: [
            { src: "/photos/session-09-1", alt: "The glass room under the vines, people along both sides of the long table, a row of coloured stools in front", width: 1600, height: 1200 },
            { src: "/photos/session-09-2", alt: "The whole room from a round wooden table in the corner, every seat taken, the bar at the far end", width: 1600, height: 1200 },
            { src: "/photos/session-09-3", alt: "A speaker standing by the bar with a microphone", width: 1536, height: 2048 },
            { src: "/photos/session-09-4", alt: "Someone talking beside the TV with their workflow on screen, a laptop on the stool in front", width: 1536, height: 2048 },
            { src: "/photos/session-09-5", alt: "During the Q&A, a row of people on stools, one of them talking into the microphone", width: 1536, height: 2048 },
          ],
        },
      ],
      photoCount: (n: number) => `${n} photo${n === 1 ? "" : "s"}`,
    },






    rules: {
      eyebrow: "House rules",
      title: "All five of them.",
      items: [
        "10 December is free: signing up is only so we know how many chairs, and you order a drink or something to eat at the venue. From 18 February 2027 you need a ticket, which includes one drink and a snack.",
        "The time never moves — Thursday mornings, always. 10 December is at The Avenue in Chatswood, right by the station. The ticketed sessions from 18 February 2027 are provisionally at Vogue Cafe, Darling Harbour; the ticket page has the final venue, and everyone who booked gets an email if it changes.",
        "Talk about what you actually did: the result if it worked, where you got stuck if it did not. Sharing is always optional; people who only come to listen are just as welcome.",
        "Nothing is sold from the floor. Show how, no ads, no pitching courses. People here only to harvest contacts or hunt will be asked to leave.",
        "What is said in the room stays there. Client names and business numbers someone mentions do not go further.",
      ],
      more: "All eight agreements →",
    },

    signup: {
      eyebrow: "Sign up",
      title: "Sign up so I know how many seats to book.",
      coach: {
        coachNote: "Only pressing it sends this line to DeepSeek for one follow-up question.",
        coachEnough: "That one is specific enough.",
        coachSharper: "That will do — much easier to pick up than before.",
        coachSocial: "That reads more like wanting to meet people, which is fine. To get it picked up on the day, turn it into one specific question.",
        coachSpent: "This button is not available right now. It does not affect signing up.",
      },
      returning: {
        hello: "Welcome back, {name}. Pick a session and what you want out of it this time — I have the rest.",
        notYou: "Not you, or need to change your details?",
      },
      fields: {
        name: "What should I call you",
        namePlaceholder: "Real name or handle, either is fine",
        email: "Email",
        emailPlaceholder: "you@example.com",
        emailRequired: true,
        wechat: "WeChat ID",
        wechatPlaceholder: "Optional",
        wechatRequired: false,
        wechatHint: "Announcements currently go through a WeChat group. Leave it and I will add you. Your ID is in WeChat → Me → next to your photo, not your nickname.",
        purpose: "Which sounds most like you?",
        purposeOptions: [
          { value: "biz", label: "I run a business — want AI to bring in customers or save time" },
          { value: "product", label: "I build things — I have something I can open and show" },
          { value: "learn", label: "New to AI — want to learn how to use it" },
          { value: "tech", label: "Looking for opportunities: work, projects, partners" },
        ],
        steps: ["You", "Which sounds most like you?", "About you (optional)", "Which morning?"],
        recommended: "Building things? Have a look at Build Tuesday too: online, watching James build a product live with AI, for members. Thursday is welcome too while it has places.",
        recommendedBiz: "Want to see a product built from start to finish with AI? Have a look at Build Tuesday, online, for members.",
        bizFocus: "What would you most like AI to help with?",
        bizFocusOptions: [
          { value: "leads", label: "Finding customers" },
          { value: "content", label: "Content and marketing" },
          { value: "service", label: "Customer service, replies" },
          { value: "ops", label: "Internal work, saving time" },
          { value: "unsure", label: "Not sure yet" },
        ],
        bizFocusHint: "Optional, pick any.",
        buildingProduct: "In a sentence: what are you building?",
        buildingProductPlaceholder: "e.g. a tax assistant for accounting firms, in beta",
        buildingTech: "In a sentence: what are you good at, and what are you looking for?",
        buildingTechPlaceholder: "e.g. React and AI agents; looking for people to build a product with",
        learnLevel: "How far have you got with AI?",
        aiLevel: "How familiar are you with AI?",
        aiLevelOptions: [
          { value: "none", label: "Barely used it" },
          { value: "sometimes", label: "Now and then" },
          { value: "daily", label: "Every day" },
          { value: "builder", label: "I build AI products" },
        ],
        aiLevelHint: "Optional. Never used it is welcome too — it helps us plan what to cover.",
        industry: "Which industry are you in?",
        industrySkip: "(Skip)",
        industryOptions: [
          { value: "tech", label: "Software / internet / IT" },
          { value: "ecommerce", label: "E-commerce / retail" },
          { value: "food", label: "Hospitality / food" },
          { value: "property", label: "Property / construction" },
          { value: "finance", label: "Finance / accounting / insurance" },
          { value: "professional", label: "Law / migration / consulting" },
          { value: "education", label: "Education / training" },
          { value: "health", label: "Health / beauty" },
          { value: "media", label: "Media / content / marketing / design" },
          { value: "trade", label: "Import-export / logistics / manufacturing" },
          { value: "student", label: "Student / between jobs" },
          { value: "other", label: "Something else" },
        ],
        industryHint: "Optional — pick the closest one.",
        topic: "What do you most want to talk about, or ask, this week",
        topicPlaceholder: "An iOS cofounder / how the R&D tax offset actually gets claimed / how other people's AI workflows look",
        topicBiz: "What is the one thing in your business you most want AI to do?",
        topicBizPlaceholder: "e.g. replying to customers on WeChat takes two hours a day / I pay $800 a month for social posts that don't land",
        topicBizHint: "Add how it is done now and what it costs in time or money — that is what gets you to someone who can take it on.",
        tuesdayBring: "What are you bringing to this Tuesday?",
        tuesdayBringOptions: [
          { value: "need", label: "A need: something I want AI to do" },
          { value: "project", label: "A project: half done, want opinions" },
          { value: "help", label: "Help: listen and give my view" },
        ],
        tuesdayBringHint: "Bring a need and James may pick it to build live, online, on the Tuesday.",
        tuesdayNeedTopic: "What is the need, in a sentence?",
        tuesdayNeedPlaceholder: "How it is done now, what it costs in time or money, what result you want",
        tuesdayProjectTopic: "What is the project, in a sentence?",
        tuesdayProjectPlaceholder: "What you built, where you are stuck, what you want an opinion on",
        topicHint: "The more specific, the more likely someone picks it up on the day.",
        publishCard: "Put this on the member wall",
        publishCardHint: "Your name, what you are working on and this week's topic go on the member wall. Email and WeChat ID are never shown, and you can take it down any time.",
        contactPrivacy: "Only the organiser sees your WeChat ID — never public, never shared.",
        building: "What are you working on?",
        buildingPlaceholder: "A product, a side project, or just what you have been learning. A sentence or two is plenty.",
        demoIntent: "Want to share something this time?",
        demoProduct: "Could you open it and show people on the day?",
        demoOptions: [
          { value: "yes", label: "Yes, it opens" },
          { value: "maybe", label: "Half built" },
          { value: "listen", label: "Just listening this time" },
        ],
        demoIntentHint: "Nothing has to be finished. If you have something to show, pick the opening share when you sign up.",
        openingShare: "Want to show how your line of work uses AI this week?",
        openingShareOptions: [
          { value: "yes", label: "Yes, I'll share" },
          { value: "maybe", label: "Maybe" },
          { value: "listen", label: "Just listening this time" },
        ],
        openingShareTopic: "What would you share? One line is enough",
        openingShareTopicPlaceholder: "One thing your line of work handed to AI, what it saves, what didn't work…",
        openingShareHint: "Each Thursday, one or two members show one thing their line of work handed to AI: how it was done before, what it saves now, and what didn't work. If you're picked, you'll hear from us beforehand and we'll prepare it together.",
        pickOne: "Pick one",
        dinner: "Stay for dinner afterwards (A${price} incl. GST: a main and a coffee, {cap} seats)",
        dinnerDish: "Pick a dish",
        dinnerHint: "{place}, {time}. Everyone gets a two-minute introduction, then five minutes of Q&A each, so everyone has the same time. Pick a main from the list; order your coffee on the day. A seat is yours once paid; no refunds, but you can pass it to someone else.",
        session: "Which session are you coming to?",
        sessionTimeSuffix: "10:30am",
        sessionFull: "full · waitlist only",
        sessionNone: "Mornings don't work (tell me about evening or weekend sessions)",
        availability: "What other times could you make?",
        availabilityOptions: [
          { value: "weekday_evening", label: "Weekday evenings" },
          { value: "weekend_day", label: "Weekend daytime" },
          { value: "weekend_evening", label: "Weekend evenings" },
        ],
        // See the Chinese block above for why these three are folded away, and
        // why the spend question asks about money rather than about tokens.
        extras: "More, optional: email, how you heard, the member wall",
        aiModels: "Which AI models do you mostly use?",
        aiModelsHint: "Optional — pick any.",
        aiModelGroups: [
          {
            label: "Overseas",
            options: [
              { value: "intl_openai", label: "ChatGPT / GPT" },
              { value: "intl_claude", label: "Claude" },
              { value: "intl_gemini", label: "Gemini" },
              { value: "intl_other", label: "Other overseas (Grok, Llama…)" },
            ],
          },
          {
            label: "China",
            options: [
              { value: "cn_deepseek", label: "DeepSeek" },
              { value: "cn_qwen", label: "Qwen" },
              { value: "cn_kimi", label: "Kimi" },
              { value: "cn_doubao", label: "Doubao" },
              { value: "cn_other", label: "Other China (GLM, MiniMax…)" },
            ],
          },
        ],
        aiSpend: "Roughly what do you spend on AI a month?",
        aiSpendHint: "Optional — pick the line closest to you, in USD.",
        aiSpendSkip: "(Skip)",
        aiSpendOptions: [
          { value: "free", label: "Free tiers only" },
          { value: "lt_50", label: "A subscription or two (under 50)" },
          { value: "50_200", label: "Subscriptions plus some API (50–200)" },
          { value: "200_1000", label: "API / agents running daily (200–1000)" },
          { value: "gt_1000", label: "Batch jobs, or a team on it (1000+)" },
        ],
        source: "How did you hear about this?",
        sourcePlaceholder: "Optional",
      },
      supportNote:
        "10 December is free. A venue does charge a minimum spend or a room fee each week, usually a hundred or two, which I cover — ",
      supportNoteCta: "what running it costs",
      supportNoteTail: ". Chipping in is optional and changes nothing either way.",
      cameraNotice:
        "We take photos and short videos on the day, and may livestream. Rather stay off camera? Tell me when you arrive. Want something taken down later? Just ask.",
      submit: "Sign up",
      submitting: "Sending…",
      successTitle: "You are signed up.",
      waitlistTitle: "You are signed up — on the waitlist.",
      waitlistBody: "The 40 seats for this one are taken and you are on the waitlist. The room cannot hold more, so if you are not booked please move to the next Thursday — you can do that at vibethursday.com/my. If someone cancels, or in a special case, I will contact you directly; please come only once you hear from me.",
      successAll: "You are now down for {n} Thursdays:",
      successTagBooked: "booked",
      successTagWaitlist: "waitlist (come once you hear from me)",
      successPassHint: "Take a screenshot. At check-in, this is the name to look for.",
      successMore: "If you only meant one of them, open vibethursday.com/my and cancel the extra one.",
      successNoSession: "No session picked this time — you are on the list, and I will let you know when one fits.",
      classStep: "How would you like to learn?",
      classCardTitle: "Want someone to walk you through it?",
      classCardBody: "Sunday 13 December, the AI + personal brand class (taught in Chinese): learn some AI, make some content, bring your business more chances. A$699, with lunch; past students get three refresher sessions.",
      classCardCta: "See the day and sign up →",
      classSubmit: "Register, and tell me about new classes first",
      thursdayInstead: "I'd rather come on a Thursday first →",
      classInstead: "← Register for the small class instead",
      classDone: "You're registered. The 13 December class and its signup are at vibethursday.com/class; I'll message you first about new ones.",
      successBody: "The address is on vibethursday.com/go, and reminders go out in the WeChat group. If you left a WeChat ID I will add you to it.",
      successBodyNoEmail: "I will add you to the WeChat group with the ID you left; the address and reminders go out there.",
      successMy: "To change or cancel, open vibethursday.com/my.",
      successRecap: "What you signed up with",
      successRecapName: "Name",
      successRecapWechat: "WeChat ID",
      successRecapEmail: "Email",
      successRecapHint: "Claiming your card on another device? Type these exactly as shown.",
      successSwitched: "We have given up {date} for you, so someone else can have the place.",
      successClaimBody: "Claim your member card while you're here — it's prefilled, and doubles as your name badge on the day.",
      successClaimCta: "Claim my card",
      successSupportBody: "Separately: I cover the venue myself — ",
      successSupportCta: "there is a page for it",
      successSupportTail: ", entirely optional, and it changes nothing either way.",
      errorGeneric: "That did not go through. Give it a moment and try again, or scan the WeChat code below.",
      errorRobot: "The bot check did not pass. Reload the page and try again.",
      errorRequired: "Name and email are required.",
      errorNeedContact: "Leave at least one way to reach you — email or WeChat.",
      errorWechatId: "That looks like a WeChat nickname rather than a WeChat ID. To find your ID: open WeChat → Me → the «WeChat ID:» line next to your photo. It is usually 6+ characters starting with a letter; a phone number works too. A nickname cannot be found, so I cannot add you to the group. If it is right as it is, tap submit again.",
      errorPurpose: "Pick which sounds most like you — just one.",
      sessionTimeSuffixTuesday: "10:30am · Build Tuesday (online)",
      hook: "Thursday is for meeting people. If you have a specific need or build things, come to Build Tuesday; if you want to be walked through it, have a look at our paid classes.",
      hookTuesdayCta: "See Build Tuesday",
      compareFold: "How Thursday and Tuesday differ",
      rulesNote: "Signing up means you are fine with the five rules →",
      compare: {
        rows: ["When, where", "For", "How it runs", "Places", "Cost"],
        thursday: {
          name: "Thursday · Vibe Thursday",
          cells: ["Thursdays 10:30–12:00 · The Avenue, Chatswood", "Business owners, people new to AI, anyone meeting people", "Member demos to open, then Q&A and open chat", "40", "Free to attend; everyone orders one thing from the venue"],
        },
        tuesday: {
          name: "Tuesday · Build Tuesday",
          cells: ["Tuesdays 10:30–12:00 · online (Zoom)", "Anyone who wants to see a product built with AI: people building things and business owners alike", "Watch James build a real product live with AI, then hear which products make money", "Co-creator members and mentors; signups close at 8pm the night before", "Included with membership (A$599 for 4 weeks); no single tickets"],
          cta: "Sign up for Tuesday",
        },
      },
      tuesdayHint: "If you build things, have a look at Build Tuesday too: online, watching James build a product live with AI, for members.",
      tuesdayHintCta: "Switch to Tuesday",
      tuesdayOverflow: "Thursday is full. Build Tuesday on {date} (online, for members) still has places:",
      tuesdayOverflowCta: "Move to Tuesday",
      feeMember: "No fee for you this time.",
      memberUpsell: {
        title: "Online Tuesday is for members",
        body: "A$599 for one block of four Tuesdays, paid once, nothing more charged later. Four weeks is enough to build a product.",
        cta: "About membership",
      },
      onlineMembersOnly: "Online Tuesday is for co-creator members and mentors. Not a member yet? Join and you're in.",
      onlineMembersOnlyCta: "About membership",
      feeDue: "One step left: transfer {amount} to confirm your place.",
      feeDueCta: "Pay now",
      feeDueCardCta: "Pay {amount} by card (Apple Pay / Google Pay)",
      payMissing: "Already paid the membership or this session, but it isn't showing here? Message James on WeChat and he'll fix it.",
      payMissingCta: "Message James on WeChat",
      payMissingHref: "/#contact",
      dinnerDue: "Dinner seat: pay to hold it.",
      feeDueHold: "One step left: pay {amount} within {minutes} minutes. Your place is locked in once paid, and released to someone else if not.",
      dinnerDueHold: "Your dinner seat is held for {minutes} minutes. It is locked in once paid, and released if not.",
      dinnerDueCta: "Pay for dinner",
      dinnerWaitlist: "Dinner is full; you're on the waitlist and we'll message you if a seat opens.",
      dinnerSkipped: "You're on Thursday's waitlist, so dinner can be booked once you have a place.",
      interestTitle: "What else would you come to? Optional — one tap.",
      interestOptions: [
        { value: "tuesday", label: "Online Tuesday: watch James build a product with AI" },
        { value: "class", label: "A paid small class, walked through step by step" },
        { value: "none", label: "Neither — Thursday is enough" },
      ],
      interestThanks: "Noted — thanks.",
      interestThanksClass: "Noted. The classes are paid — the current one and its signup are at vibethursday.com/class, and I'll message you first about new ones.",
      errorEmail: "That email address does not look right.",
      errorClosed: "Signups for that date have closed. Refresh the page and pick the next one.",
    },

    thanks: {
      eyebrow: "NSW Small Business Month 2026",
      title: "A thank-you from the NSW Small Business Commissioner.",
      lede: "In October 2026 we took part in NSW Small Business Month as a Collaboration Partner. Afterwards the NSW Small Business Commission sent us a certificate and a letter.",
      certificate: "Certificate of Appreciation",
      certificateAlt: "Certificate of Appreciation for a 2026 Collaboration Partner, from the NSW Small Business Commission",
      letter: "Thank-you letter",
      letterAlt: "Letter from NSW Small Business Commissioner Kalina Koloff thanking a 2026 Collaboration Partner, dated 27 November 2026",
      note: "Some details are masked. Select an image to see it full size.",
    },

    faq: {
      eyebrow: "05 Questions",
      title: "The ones people ask first.",
      items: [
        {
          q: "I have not built anything yet. Can I come?",
          a: "Yes. Sharing is optional, and there are always more people listening than speaking. The bar for taking a turn is low too: nothing has to be finished — one thing your line of work really handed to AI is enough, and what did not work is often the best part. You do not even need a product — one specific question is enough. The only real bar is genuine interest — this is not a networking room.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "Do I need to code?",
          a: "No. What you made with AI does not have to be code — a content pipeline, an automation, a prompt system all count.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "What language is it in?",
          a: "Mostly Mandarin right now, and there is no plan for an English session yet. The language is not a limitation, it is why the conversation goes deep — Sydney is not short of English-language AI meetups, it was short of this one. If an English session ever happens it will be a separate one, not this one translated.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "Where exactly?",
          a: "The Avenue, 465 Victoria Avenue, Chatswood NSW 2067 — the round building on the corner of Brown and Railway Streets, right by Chatswood station; come in through the courtyard. That is where 10 December is. For the ticketed sessions from 18 February, the ticket page has the address.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "Does it cost anything?",
          a: "10 December is free. From 18 February 2027 you need a ticket: $39, including one drink and a snack. On 10 December everyone at the table orders a drink — coffee, tea, whatever you like — and that is your own tab. If you ever want to help keep it going, ",
          href: "/support",
          linkLabel: "there is a page for it",
          aTail: ". Chipping in is entirely optional, with nobody able to see who did and who did not. Separately, there is no pay-for-stage-time sponsorship: floor time is earned by building something, not bought. Someone offering a room with no strings attached is a different question.",
        },
        {
          q: "Can I promote my own product here?",
          a: "You can show what you built and how you did it — that is the format. But no ads and no pitching courses from the floor. Looking for users, a cofounder, or feedback belongs on your member card, and in the open conversation after. Someone else's turn is not your stage. That applies to everyone, me included.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "Why mornings, not afternoons?",
          a: "3pm collides with school pickup, which rules out anyone with kids. Mornings also fix a practical problem: plenty of Sydney cafes shut by mid-afternoon. If mornings are working hours for you, do not just close the tab — sign up and pick ",
          href: "#signup",
          linkLabel: "\"mornings do not work for me\"",
          aTail: " instead. If an evening or weekend session ever happens, that list is who I go to.",
        },
        {
          q: "I cannot make this week. Can I come next week?",
          a: "Of course. It runs every week and you do not need a streak. Just ",
          href: "#signup",
          linkLabel: "come back and pick the session",
          aTail: " before each one you are coming to — I book the table off that number. After the first time it is two taps; your details are remembered.",
        },
        {
          q: "It was full and I am on the waitlist. Can I still come?",
          a: "As a rule, please move to the next one. Each session holds 40 seats and the room cannot fit more — with too many people, those standing at the back cannot even hear. After 40, signups go on the waitlist; if someone cancels, or in a special case, I contact the waitlist directly, in order — please come only once you hear from me. If you have not heard, move to the next Thursday at vibethursday.com/my.",
          href: null,
          linkLabel: null,
          aTail: null,
        },
        {
          q: "How do I know I am booked? How do I change the date?",
          a: "Open ",
          href: "/my",
          linkLabel: "vibethursday.com/my",
          aTail: " and enter the name and WeChat ID you signed up with. It shows which Thursdays you are down for and whether you are on a waitlist, and lets you move to another Thursday or cancel — if you cannot make it, cancelling frees your place for someone waiting.",
        },
      ],
    },

    contact: {
      eyebrow: "06 Contact",
      title: "Can't find us? Add me on WeChat.",
      lede: "Venue changes, questions before you come, or you're lost downstairs on the day — scan and message me directly. Faster than email.",
      caption: "Scan with WeChat",
      alt: "James's WeChat QR code",
    },

    // The first sentence has to be "it's free", not "support us". Reversed, the
    // page reads as the first step towards charging — the exact reading this
    // whole design exists to avoid.
    sbm: {
      meta: {
        title: "NSW Small Business Month · Two free AI mornings · Vibe Thursday",
        description:
          "8 and 15 October, Chatswood, free. An official NSW Small Business Month event, run in Mandarin, for people who run a business. Nothing is sold.",
      },
      eyebrow: "NSW Small Business Month 2026",
      title: "Two mornings on the part of AI that is useful if you run a business",
      lede:
        "These are official events of NSW Small Business Month 2026, a program run by the NSW Government. Free, in person, and run in Mandarin.",
      fromGov:
        "If you came from the NSW Government event page: this is where you register. The form is further down.",

      sessionsTitle: "The two sessions",
      sessions: [
        {
          date: "Thursday 8 October · 10:30am – 12:00pm",
          title: "What actually changed for a small business this year, and what is noise",
          body:
            "Most of what gets written about AI is written for people who build software. This is the other list: the few things that changed what it costs to find a customer, answer one, or get a quote out — and the much longer list of things that are demos.",
        },
        {
          date: "Thursday 15 October · 10:30am – 12:00pm",
          title: "Getting found when your customer asks an AI instead of searching",
          body:
            "People increasingly ask an assistant for a recommendation rather than typing into a search box. We work through a real example of what a business needs to have in place before an assistant can name it — and what makes no difference at all.",
        },
      ],

      formatTitle: "What the room is like",
      format: [
        "Members show how AI is actually used in their line of work: what it saves, and what did not work. Not a product demo.",
        "Everyone says what line of work they are in, so you can find people in your field before you leave.",
        "The session is run in Mandarin, not English. Sydney is not short of English-language AI events; it was short of this one.",
      ],

      newcomerTitle: "If this is your first one",
      newcomerBody:
        "Vibe Thursday is a Sydney AI meetup that runs every Thursday morning. It has run weekly since August 2026, with twenty or thirty people at each. These two October mornings are the ones listed on the NSW Small Business Month calendar: the same format as every other week, pitched deliberately at people who run a business.",
      newcomerNote:
        "No technical background needed, no laptop needed, nothing to prepare.",

      noSellingTitle: "What will not happen",
      noSelling: [
        "Nothing is presented, promoted or sold — no product, no service.",
        "There is no paid follow-on, and no 'try it free then pay' arrangement behind it.",
        "Nobody leaves holding a quote.",
      ],
      noSellingNote:
        "That is what the NSW Small Business Month terms require, and it is also what we were already doing: this meetup has been free since the first session. All of this is about the 8 and 15 October sessions only.",

      signupTitle: "Register",
      signupLede:
        "A minute to fill in. It is the only way we know how many chairs to put out.",

      acknowledgement:
        "These sessions are part of the 2026 NSW Small Business Month program, in partnership with the NSW Government.",
      back: "See what a normal Thursday looks like",
    },
    support: {
      meta: {
        title: "What this costs · Vibe Thursday",
        description:
          "Thursdays up to 10 December are free. They are not costless though — a venue charges a minimum spend or a room fee each week, usually a hundred or two. If you ever want to help carry that, this is where.",
      },
      eyebrow: "Costs",
      title: "Free up to 10 December. Not costless.",
      lede: "The important part first: Thursdays up to 10 December are free, with no ticket. From 18 February 2027 you need one. This page is not selling anything.",

      costTitle: "What a week costs",
      costItems: [
        {
          label: "The venue",
          value: "A$100–200",
          note: "Some places charge a minimum spend, some charge for the room. It changes week to week, it does not change with how many people come, and the odd session runs higher.",
        },
        {
          label: "Your drink",
          value: "Your own tab",
          note: "The venue asks that everyone at the table orders something — coffee, tea, a soft drink, a juice. It does not have to be coffee. Unrelated to the above, and it is your own tab.",
        },
      ],
      costNote:
        "I currently cover that myself. Not unaffordable, just no reason for one person to carry it.",

      askTitle: "If you want to chip in",
      askBody:
        "Ten or twenty dollars is plenty. Once, occasionally, or never — all completely fine. Most people who come will not chip in, which is normal and changes nothing.",
      askScaleNote:
        "For scale: a session costs roughly a hundred or two, with about twenty people in the room — a few dollars each. There is no need to give more. This is not a fundraiser.",
      askOptIn:
        "If you want to be on the \"who keeps this going\" list, put a name in the payment message. Leave it out and you are not listed, and I will not ask.",
      linkCta: "Chip in",

      thanksTitle: "Who keeps this going",
      thanksLede:
        "As in any open source project, a contributor was never only the person who paid: people who brought a friend, who showed something, who helped set up, are all here. The list is opt-in — put a name in the payment message if you want to be on it, leave it out if you do not, and nobody will ask.",
      thanksKinds: {
        money: "chipped in",
        demo: "showed something",
        brought: "brought people",
        helped: "helped out",
      },
      thanksNote:
        "The order is when people joined it, not a ranking, and amounts are never recorded. Not being on this list means nothing — most people never put their name down.",

      rulesTitle: "Three things that will not change",
      rules: [
        "Nobody can be spotted for not giving. Who gave and how much is never said, and the thank-you list is opt-in — someone who chipped in and stayed off it looks exactly like someone who never did.",
        "Chipping in buys nothing — not floor time, not billing, not any kind of preference. Time on the floor is earned by building something. That applies to everyone, me included.",
        "Anything left over is not refunded. It rolls into the next session and cushions things like a venue price rise. Shortfalls are on me.",
      ],

      back: "← Back to the home page",
    },

    footer: {
      tagline: "See you Thursday.",
      location: "Thursday mornings, 10:30am · Sydney",
      supportLink: "What this costs",
      consultLink: "Book a one-to-one with James",
      botLink: "VT Bot: an AI assistant in WeChat",
      sourceLink: "This site's source on GitHub",
    },

    members: {
      meta: {
        title: "Member directory: people building with AI in Sydney · Vibe Thursday",
        description:
          "The member directory of Vibe Thursday, a Sydney AI community: indie builders, business owners, advisors and creators — what each is working on, looking for and can help with. Filter by role and tag (AI agents, content, going global, e-commerce) to find partners, customers and peers.",
        memberOf: "{name} is a member of Vibe Thursday, a Sydney AI community",
        memberOnly: "{name} is a member of Vibe Thursday, a Sydney AI community. Their card says what they are working on, looking for and can help with; meet in person at the Thursday morning AI meetup in Sydney.",
      },
      eyebrow: "Members",
      title: "Who comes, and what they are working on.",
      lede: "This all used to live in a WeChat group and vanish within days. Now it is here. You do not need a product to have a card — what you are looking for is more useful than what you have shipped.",
      claimCta: "Claim my card",
      editCta: "Edit my card",
      thisWeek: "Coming this Thursday",
      lastSession: "At the last session",
      everyone: "Everyone",
      others: "Everyone else",
      empty: "Nobody has claimed a card yet. Be first.",
      emptyFiltered: "Nobody here yet under that filter.",
      // Both are phrased to read correctly at one as well as at twelve, which
      // is why neither says "people" or "sessions" with a bare count in front.
      countLabel: "{n} shown",
      attended: "Sessions: {n}",
      lookingFor: "Looking for",
      canHelp: "Can help with",
      answered: "Answered {n} on the Wharf",
      thisWeekTopic: "This week",
      topicOn: "Wanted to talk about, {date}",
      topicUndated: "Wants to talk about",
      visit: "Open",
      back: "← All members",
      filterAll: "All",
      searchLabel: "Search members",
      searchPlaceholder: "Forgotten the name? Search what they do — \"SEO\", \"ads\"",
      searchSubmit: "Search",
      searchClear: "Clear search",
      tagsLabel: "Popular tags",
      worksOnly: "Has works",
      pageLabel: "Page {p} of {n}",
      prev: "← Previous",
      next: "Next →",
      results: "{n}",
      searchEmpty: "Nothing matches \u201c{q}\u201d. Try another word — or they may not have claimed a card yet.",
      claimHint: "Signed up but can't find yourself? A card shows here once you claim it and make it public — one minute.",
      claimPublishCta: "Claim / publish my card",
      identityLabel: "By identity",
      identity: { mentor: "Mentors", builder: "Builders", cocreator: "Co-creator members", member: "Everyone else" },
      clearTag: "Clear tag filter",
      roles: {
        builder: "Building a product",
        business: "Has a business",
        advisor: "Professional services",
        creator: "Makes content",
        organiser: "Runs a community",
        listener: "Here to listen",
      },
      kinds: {
        product: "Product",
        business: "Business",
        media: "Channel",
        community: "Community",
        profile: "Profile",
      },
      stages: {
        idea: "💡 Idea",
        local: "🔧 Runs locally",
        beta: "🧪 In beta",
        live: "🚀 Live",
        revenue: "💰 Making money",
      },
      platforms: {
        xhs: "Xiaohongshu",
        wechat: "WeChat",
        x: "X",
        linkedin: "LinkedIn",
        youtube: "YouTube",
        podcast: "Podcast",
        github: "GitHub",
        substack: "Substack",
        other: "Other",
      },
    },

    wharf: {
      meta: {
        title: "The Wharf · Vibe Thursday",
        description:
          "What people are bringing to Vibe Thursday. The one line everyone writes on the sign-up form — what they most want to ask — all in one place, so you know who to talk to before Thursday.",
      },
      eyebrow: "The Wharf",
      title: "What people are asking.",
      lede: "Things somebody genuinely wants to ask, and that one morning on a Thursday will not always get to. See one you can answer, and Thursday is ten minutes with that person.",
      place: "Down the wharf for a serve of chips.",
      say: {
        waiting: "Bored… {n} questions up this week",
        quiet: "Nothing up for this week yet. The earlier ones are below.",
        empty: "Nothing doing.",
      },
      thisWeek: "This week",
      foldedSummary: "{n} earlier: untouched for three weeks, or closed",
      noSession: "Cannot do Thursday mornings",
      comingLabel: "Coming this Thursday",
      emptyWeek: "Nothing up for this one yet. Write a line when you sign up and it lands here.",
      older: "{n} earlier sessions and {m} questions are not on this page — they are still on the cards they came from.",
      laneQuestion: "Questions",
      laneVague: "Not clear yet",
      laneVagueNote: "Real questions, but you cannot tell yet whether you are the right person. The line beside each one is what is missing — ask that first if you run into them.",
      laneChat: "Looking to meet",
      laneChatNote: "Not questions — people saying who they would like to meet. Nothing to answer here, but worth seeing.",
      status: {
        open: "Up",
        claimed: "Taken",
        closed: "Done",
        sunk: "Sunk",
      },
      comingCta: "I'll be there for this",
      comingSession: "Which Thursday",
      comingNote: "{names} will be there for this one",
      answerCta: "Answer here",
      answerPlaceholder: "The specific version helps most — what you did, where it broke, what did not work.",
      answerSubmit: "Post it",
      imageCta: "Add a picture",
      imageChosen: "Change it",
      imageWarning: "⚠️ This page is public. Before you post a screenshot, look at what else is in it — revenue, customer names, other tabs, a key.",
      editCta: "Edit",
      editSubmit: "Save",
      editPlaceholder: "Add the missing piece, so a reader can tell whether they are the right person.",
      edited: "edited by the author",
      editDuplicate: "You already have that exact question up.",
      askCta: "Ask one",
      askPlaceholder: "One line. The more specific, the more likely somebody picks it up.",
      similarAnswered: "Somebody asked nearly the same thing and it has an answer — have a look first:",
      similarSee: "See the answer",
      similarAskAnyway: "Read it, still stuck — ask anyway",
      similarMerged: "Somebody already asked nearly the same thing and nobody has answered yet. Your name is now under that question, so you will both see the answer:",
      similarUnmerge: "Not the same question — post mine on its own",
      similarOk: "OK",
      askSession: "For which Thursday",
      askNoSession: "No particular session",
      coachCta: "Help me make it specific",
      coachAgain: "Look again",
      coachSharper: "That will do. Much easier to pick up than the first one. Post it.",
      coachEnough: "That one is specific enough. Post it.",
      coachSocial: "This will sit in the looking-to-meet lane. Nothing there gets answered, but it does get read. Want an answer, make it a question about one specific thing.",
      coachSpent: "That button is out for today. Post anyway — it never blocked you.",
      coachNote: "Pressing that button — and nothing else on this site — sends what you wrote to DeepSeek and asks it for one follow-up question back.",
      oneAtATime: "You already have one open question. Close that one first — that way every question has somebody on the hook for it.",
      closeCta: "This one is done",
      closeSubmit: "Close it",
      outcomeLabel: "What you got",
      outcomePlaceholder: "One line: what did you end up with? (Optional)",
      thankLabel: "Buy someone chips",
      thankNobody: "Nobody in particular",
      thanked: "{asker} bought {helper} a serve of chips",
      outcomeShown: "Outcome: {text}",
      answeredBy: "{name} answered",
      working: "…",
      failed: "That did not go through — try again",
      signedOutNote: "Claim your card to take a question or answer one.",
      signInCta: "Claim my card",
      copyLink: "Copy a link to this one",
      langNote: "The questions are in Mandarin. That is the language the room runs in, and they are printed here exactly as they were written.",
      strip: {
        q1: "Where are we flying to?",
        a1: "Down the wharf for chips, I reckon",
        q2: "You have misunderstood me, mate. I mean the ultimate point of it. What are we living for?",
        a2: "Chips. Down the wharf.",
      },
      gullAlt: "A silver gull standing on wharf decking, staring deadpan at a single chip lying in front of it.",
      panelAlt: [
        "Two silver gulls side by side on a wharf rail, looking out to sea, neither of them saying anything.",
        "The smaller gull has turned to the larger one; both beaks are open.",
        "Close-up of the larger gull, beak open, looking earnest.",
        "Close-up of the smaller gull, beak open, completely deadpan.",
      ],
      how: {
        title: "Want your question up here?",
        body: "Fill in «what do you most want to ask» when you sign up, and tick «put this on the member wall». Two steps, nothing else to fill in anywhere. The more specific it is, the more likely someone picks it up — «how do I grow» does much less than «my app only gets organic installs, where does the first paying user come from».",
        cta: "Sign up",
      },
      membersCta: "See the member wall",
    },

    archive: {
      meta: {
        title: "Sessions · Vibe Thursday",
        description:
          "Every Vibe Thursday: the photos from that morning, what people wanted to ask, and who was there.",
      },
      eyebrow: "Sessions",
      title: "Every session, and what happened.",
      lede: "The photos, the questions that were on the Wharf that week, and who came. They used to live on three different pages.",
      totals: {
        sessions: "Sessions",
        sessionsUnit: "",
        signups: "Have signed up",
        signupsUnit: "people",
        cards: "Member cards",
        cardsUnit: "",
        questions: "Questions",
        questionsUnit: "",
      },
      totalsNote:
        "How many actually turned up to a session is in the line under that session.",
      questionsLabel: "On the Wharf that week",
      moreQuestions: "{n} more",
      morePhotos: "{n} more photos from that morning",
      noPhotos: "No photos from this morning; this one is from another (redrawn from a photo, faces replaced).",
      posterAlt: "A hand-painted illustration of {title}, drawn from that morning’s own photographs: the café, the long tables and the people around them, every person redrawn as a painted character.",
      peopleLabel: "There that morning (of the people with a card)",
      peopleNote: "Only counts people who have claimed a card, so it is lower than the number in the room.",
      empty: "Nobody from this session has a card yet.",
      photoAlt: "Photos from this session",
      backToWharf: "Go to the Wharf",
      sessionN: "Session {n}",
      attended: "{n} turned up",
      estimated: "About {n} came",
      checkedIn: "{n} checked in",
      tuesdaySession: "Build Tuesday",
      extraSession: "Extra session",
      attendedNote: "",
      wallTitle: "Who was there",
      wallTitleToday: "Who is here today",
      wallLede: "People who checked in on the day and agreed to be shown. A member card where there is one, otherwise a name and what they are building.",
      unnamed: "{n} more checked in and chose not to be named.",
      noCheckins: "No check-ins were recorded for this session.",
      detailCta: "This session’s page →",
      backToArchive: "← All sessions",
      detailDescription: "{title}: who was there, the photos and the questions from that morning.",
      detailDescriptionNote: "Vibe Thursday, Sydney's Thursday AI meetup · {title}: {note}",
      upcomingEyebrow: "Next session",
      upcomingTitle: "{date}. Not yet.",
      upcomingLede: "On the day this page becomes \"who is here today\"; until then it is that session's introduction. Time, place and run of show are below; sign up on the home page.",
      upcomingCta: "Sign up for this one",
      photos: {
        title: "From the room",
        lede: "Photos taken by people who were there, put up once the organiser has looked at them.",
        alt: "A photo from that morning, taken by someone who was there",
        uploadTitle: "Took photos that morning? Add them",
        uploadLede: "Nothing you upload goes public straight away: it shows up here once the organiser has looked at it. Up to 5 at a time, shrunk automatically.",
        consent: "Everyone recognisable in these photos agreed to them being posted. If you have not asked someone, please do not upload them.",
        pick: "Choose photos",
        picked: "{n} chosen",
        submit: "Upload",
        working: "Uploading…",
        done: "Got {n}, thank you. They will show up here once the organiser has looked at them.",
        errors: {
          rate_limited: "That is a lot of uploads. Try again in an hour.",
          too_large: "That photo is too large. Try another one.",
          bad_type: "One of those is not a photo, or the browser could not open it.",
          too_many_files: "Up to 5 at a time.",
          queue_full: "There are too many photos waiting for review. Try again in a few days.",
          no_consent: "Please tick the box above first.",
          generic: "That did not go through. Try again.",
        },
      },
      upcomingDescription: "Vibe Thursday {date}: Chatswood, Sydney. Doors 10:30am, starts 10:45am, done by 12:00pm, free. This one has not happened yet; here is where to sign up.",
    },

    works: {
      meta: {
        title: "Works directory: products built by a Sydney AI community · Vibe Thursday",
        description: "AI products and tools built by people at Vibe Thursday in Sydney: agents, content tools, going global, e-commerce, productivity — shipped, in beta or already earning, filterable by field and stage, and searchable.",
      },
      eyebrow: "Works",
      title: "What this room has built.",
      lede: "All of it comes off the member wall. Ordered the way the wall is — most recently around first — and not by how far along it is: being stuck somewhere is usually the more interesting conversation.",
      countLabel: "{n}",
      by: "by",
      visit: "Open",
      all: "All",
      empty: "Nothing at this stage yet.",
      emptyAll: "Nobody has put a product on the wall yet.",
      wallCta: "See the member wall",
      searchLabel: "Search works",
      searchPlaceholder: "Search by name, what it does or who made it",
      searchSubmit: "Search",
      searchClear: "Clear search",
      fieldsLabel: "Field",
      stagesLabel: "Stage",
      submitCta: "Add your work",
      resultCount: "{n} works",
      detail: {
        metaTitle: "{title}: {tagline} · Vibe Thursday works",
        metaTitleBare: "{title} · Vibe Thursday works",
        metaDescription: "{title}, made by {maker}. {tagline} {facts}From the works directory of Vibe Thursday, a Sydney AI community.",
        back: "← All works",
        maker: "Made by",
        stage: "Stage",
        fields: "Field",
        link: "Website",
        visit: "Open the website",
        noUrl: "No public link yet — find the maker through their card.",
        more: "More from {name}",
        makerCta: "See {name}'s card",
        home: "Home",
        works: "Works",
        progress: {
          heading: "Progress",
          lede: "Each entry is shown with the maker's agreement, newest first.",
          verify: "Verify with the issuer",
          proof: "See the proof",
          tuesdayBadge: "Tuesday demo",
          kinds: {
            tuesday: "Tuesday demo",
            launch: "Launch",
            users: "Users",
            revenue: "Revenue",
            credential: "Certificate",
            note: "Update",
          },
        },
      },
    },

    claim: {
      meta: {
        title: "Claim your card · Vibe Thursday",
        description: "Sign up once and your member card is waiting for you.",
      },
      eyebrow: "Claim",
      title: "Claim your card",
      lede: "If you have signed up before, it is already yours. Match the name and email (or WeChat ID) you used — the card is prefilled from what you wrote then, so it is a two-word edit away from being ready.",
      nameLabel: "The name you signed up with",
      namePlaceholder: "Exactly as on the form",
      contactLabel: "Email or WeChat ID",
      contactPlaceholder: "Either one",
      privacy: "Both fields are only used to find your signup. Neither appears on your card and neither is published.",
      submit: "Claim",
      submitting: "Looking…",
      prefilled: "Filled in from the signup made on this device — just tap claim.",
      errorNotFound: "No signup matches that. The name and the email (or WeChat ID) have to match what you signed up with exactly. Opening this page on the device you signed up from fills them in for you; failing that, ask me in the group.",
      errorRequired: "Both fields are needed.",
      errorGeneric: "That did not work. Give it a moment and try again.",
      noSignupLead: "Not signed up yet?",
      noSignupCta: "Sign up first, see you Thursday",
      checkedIn: "✓ You are checked in. Fill in your card to get on the member wall and get your own badge QR code.",
    },

    editor: {
      meta: { title: "My card · Vibe Thursday" },
      eyebrow: "My card",
      title: "My card",
      lede: "This is prefilled from what you wrote when you signed up. Make it say what you want people to see. Everything except your name is optional; anything left blank is simply not shown.",
      draftNote: "Not published yet — only you can see this.",
      liveNote: "Live on the member wall.",
      viewCard: "See the public version",
      backToWall: "← Member wall",
      displayName: "Name",
      handle: "Page address",
      handlePrefix: "/members/",
      handleHint: "Lowercase letters, numbers and hyphens. Leave it blank and one gets generated.",
      headline: "One line about you",
      headlinePlaceholder: "Who you are and what you are working on, in a sentence",
      headlineHint: "This line shows on your card in the member directory, and is the first thing people see when they find you.",
      bio: "A bit more",
      bioPlaceholder: "Optional. Background, what you are poking at, what you have been thinking about.",
      roles: "Which of these are you",
      rolesHint:
        "Pick as many as fit. Lawyers, accountants, grant and compliance people: pick \"Professional services\" — there are people here looking for you. \"Here to listen\" is a real answer too; there are always more listeners than presenters.",
      lookingFor: "🔎 Looking for",
      lookingForPlaceholder: "An iOS cofounder / my first ten users / someone who has done cross-border payments",
      canHelp: "🤝 Can help with",
      canHelpPlaceholder: "Three years of Google Ads / registering a company in Sydney the hard way",
      matchHint: "These two are the most useful thing on the wall. People find you through them, not through your title.",
      tags: "Tags",
      tagsPlaceholder: "AI agents, growth, design",
      tagsHint: "Comma separated, six at most. Pick from the common tags below where you can — the same spelling is what lets people find you by tag.",
      tagsSuggest: "Already in use:",
      assets: "Your things",
      assetsHint:
        "Products, a business, a channel, a community, a profile link — add as many as apply, up to eight. None at all is completely fine; the card still works.",
      addAsset: "＋ Add one",
      removeAsset: "Remove",
      assetKind: "Type",
      assetTitle: "Name",
      assetTitlePlaceholder: "What it is called",
      assetTagline: "One line",
      assetTaglinePlaceholder: "What it does",
      assetUrl: "Link",
      assetUrlPlaceholder: "Optional",
      assetUrlHint: "With a link, the works directory shows its icon and an \"Open the website\" button. Not shipped, only runs on your laptop? Leave it empty and pick a stage instead — that is the more interesting answer anyway.",
      assetStage: "Stage",
      assetPlatform: "Platform",
      hidden: "Keep it off the wall for now",
      hiddenHint: "Ticking this pulls the card from the wall. Nothing is deleted and you can put it back any time.",
      saveDraft: "Save draft",
      publish: "Publish to the wall",
      update: "Save changes",
      saving: "Saving…",
      saved: "Saved.",
      errorName: "A name is needed.",
      errorSlug: "That address is taken. Pick another.",
      errorGeneric: "That did not save. Give it a moment and try again.",
      signOut: "Sign out",
      badgeCta: "Use my phone as a name badge",
      draftRestored: "Restored the edits you had not saved.",
      draftDiscard: "Discard them and use the saved version",
      avatar: "Photo",
      avatarUpload: "Upload a photo",
      avatarReplace: "Replace",
      avatarRemove: "Remove",
      avatarWorking: "Working…",
      avatarHint: "Cropped square and compressed automatically, shown only on your own card. Without one you get your initial.",
      avatarFailed: "That did not upload. Try another image or another browser.",
    },

    daySwitch: { label: "Which day to sign up for", thursday: "Thursday · free · come and talk", tuesday: "Tuesday · online · members" },

    checkin: {
      meta: { title: "Check in · Vibe Thursday" },
      eyebrow: "Check in",
      title: "Find your name and tap it.",
      lede: "Everyone who signed up is here. Where two people share a name, a few words on what they are building tells them apart.",
      count: "{n} here so far",
      invalidTitle: "This code is not today’s.",
      invalidBody: "A check-in code only works on the day. Find check-in on vibethursday.com/go, or ask the organiser.",
      toGo: "This week →",
      toMy: "My sign-ups →",
      noCodeTitle: "Check in from vibethursday.com/go.",
      noCodeBody: "This page needs today’s code.",
      done: "Checked in",
      walkInCta: "Can’t find your name? Check in by typing it →",
      searchLabel: "Search your name",
      searchPlaceholder: "A few letters is enough",
      searchSubmit: "Search",
      searchNone: "Nothing matches “{q}”. You may have signed up under another name — just type yours to check in.",
      searchClear: "Show everyone",
      confirmTitle: "Are you {name}?",
      notMe: "Not me, go back",
      wallExplain: "Today’s session has a public page showing who is here. You can be on it, or just check in.",
      wallExplainCard: "You have a member card, so that is what the page would show.",
      wallExplainLight: "The page would show your name and what you are building — the line you gave when you signed up.",
      yesWall: "Check in and appear on today’s page",
      noWall: "Just check in, don’t show me",
      walkInTitle: "Can’t find your name, or didn’t sign up? Type it to check in.",
      walkInLede: "Three fields, one minute. It counts as signing up, so next week you won’t need to.",
      walkInName: "Your name",
      walkInBuilding: "What you are building",
      walkInBuildingPlaceholder: "One line is fine. It does not have to be finished.",
      walkInWechat: "WeChat ID (optional)",
      walkInWechatHint: "Needed to add you to the group.",
      walkInMissing: "A name is required.",
      doneTitle: "You’re in.",
      doneBody: "{n} here today so far.",
      doneWall: "See who is here today →",
      doneHome: "Back to the home page",
      doneTuesday: "Build Tuesday is {fee}. Not paid yet? The helper at the door has a payment code for you. Co-creator members don't pay.",
      doneThursday: "Please order a drink or a bite at the café — it's our deal with the venue.",
      walkInFull: "You're checked in. Today is full, though — please see the organiser or the helper at the door about a place and the fee.",
      oweAtDoor: "You're checked in. This session's fee is still to pay — the helper at the door has a payment code for you.",
      rateLimited: "Too many taps — give it a minute.",
      failed: "That didn’t go through. Tap again, or ask the organiser.",
    },

    feedback: {
      meta: { title: "Say something · Vibe Thursday" },
      eyebrow: "Feedback",
      title: "How was this one?",
      lede: "Six boxes, all skippable, about a minute. Anonymous — unless you put your name or WeChat ID in the last two.",
      closedTitle: "Feedback for this session has closed.",
      closedBody: "Each session collects for one week, up to the next Thursday. There will be a new code at the end of the next one.",
      noCodeTitle: "Scan the code from the end of the session.",
      noCodeBody: "This page needs that session’s code.",
      ratingLabel: "Was it worth coming?",
      ratingLow: "Not really",
      ratingHigh: "Very",
      recommendLabel: "Would you bring a friend?",
      recommendYes: "Yes",
      recommendMaybe: "Depends",
      recommendNo: "No",
      bestLabel: "The most useful part of today",
      bestPlaceholder: "Which sentence, which person, which conversation — specific is most useful",
      betterLabel: "What would be better next time",
      betterPlaceholder: "Be blunt. Only what gets written down gets changed.",
      nameLabel: "Your name (optional)",
      nameHint: "Leave one if you want a reply. Without it this is anonymous, and still read.",
      wechatLabel: "WeChat ID (optional)",
      wechatHint: "Only used if there is something to reply to. A name with no way to reach you cannot be answered.",
      wantsCallLabel: "I'd like James to look at my business",
      wantsCallHint: "A one-on-one conversation. Leave your WeChat ID and James will message you to set a time.",
      wantsCallNeedsWechat: "To be contacted about a one-on-one, leave your WeChat ID.",
      submit: "Send it",
      doneTitle: "Got it — thank you.",
      doneBody: "Every one of these gets read. See you Thursday.",
      doneSession: "See who was there →",
      doneHome: "Home",
      emptyTitle: "That was empty.",
      empty: "Pick one thing or write one line, then send it.",
      rateLimited: "Too fast — give it a minute.",
      failed: "That did not go through. Try again, or ask the organiser.",
    },


    go: {
      meta: { title: "This week · Vibe Thursday" },
      footerLink: "This week",
      eyebrow: "This week",
      titleBefore: "See you Thursday.",
      titleDay: "See you today.",
      titleAfter: "That one is done — thanks for coming.",
      sharesTitle: "Opening shares today",
      tuesdayTitle: "Today: Build Tuesday",
      tuesdayWhen: "10:30 – 12:30 · two cases taken apart, your own project, matched up before you leave · bring your laptop and charger",
      tuesdayCheckin: "Here? Check in",
      tuesdayCheckinLater: "The check-in link appears here from 10am.",
      tuesdayNotSignedUp: "Not signed up? There is still time: ",
      tuesdaySignup: "Sign up for Tuesday",
      tuesdayOnlineWhen: "10:30 – 12:00 · online · watch James build a product with AI",
      tuesdayOnlineHow: TUESDAY_ONLINE.en.howToJoin,
      when: "Doors 10:30 · starts 10:45 · ends 12:00",
      keep: "Keep this page. It is the same link every week; what is on it changes by itself.",
      signedUp: "You are signed up for this one ✓",
      questionsCandidates: "This week's candidate questions",
      questionsVote: "Vote in the group; the top two get talked through properly on the day.",
      questionsToday: "Today we talk about",
      questionsOthers: "The other candidates, written up in the group afterwards:",
      items: {
        signup: { title: "Sign up for this one", body: "One minute, free." },
        signupFull: { title: "Seats are taken — waitlist only", body: "Join the waitlist and come once you hear from me; if you are not booked, please sign up for the next one instead." },
        mySignup: { title: "Am I booked? / Change it", body: "See which Thursdays you are down for, move to another, or cancel." },
        card: { title: "Fill in my card", body: "What you are building and what you are looking for." },
        cardEdit: { title: "Update my card", body: "Say what you are working on this week before you come." },
        members: { title: "The member wall", body: "One card each — read «looking for» and «can help with»." },
        wharf: { title: "See what people want to ask", body: "Can answer one? Find them for ten minutes." },
        checkin: { title: "Remember to check in", body: "From 10am today a check-in link appears right here. One tap when you arrive." },
        checkinOpen: { title: "Check in", body: "Tap through and pick your name." },
        badge: { title: "My badge", body: "Your QR code: one scan and people see what you are working on and looking for." },
        badgeNew: { title: "Fill in your card, get your badge", body: "It puts you on the member wall and gives you your own badge QR code, so people can find you." },
        feedback: { title: "Tell us how it went", body: "One minute, anonymous, and every one is read." },
        chat: { title: "One-to-one consultation: book James", body: "60 minutes, $380 incl. GST, and the fee counts toward any project that follows. Details at jamesai.dev/consult." },
        session: { title: "Who was there", body: "The attendance wall and notes for that session." },
        nextSignup: { title: "Sign up for the next one", body: "Every Thursday morning, same place." },
      },
    },

    changelog: {
      meta: {
        title: "Changelog · Vibe Thursday",
        description: "Every change to this meetup: the venue, the format, whatever was added. Versioned, like software.",
      },
      eyebrow: "Changelog",
      title: "This meetup has version numbers.",
      lede: "It keeps changing — the format, the room, the things it does. Here is every change, newest first. This tracks the meetup itself, not the website's commits.",
      current: "Running now",
      major: "Major",
      minor: "Minor",
      majorNote: "The shape of the morning changed: a new room, a new time, or a new way of running it. You would have to tell someone who had been before.",
      minorNote: "Something exists that did not before.",
      room: "In the room",
      site: "On the site",
      scopeNote: "This tracks the meetup, so both halves are here: what changed about how the morning runs, and what the site grew. Most of the first kind never touched a line of code \u2014 they come from the run sheet and the retro kept after each session.",
      footerLink: "Changelog",
      versionLabel: "Version {v} · changelog",
    },

    badge: {
      meta: { title: "Name badge · Vibe Thursday" },
      title: "Stand your phone up in front of you",
      lede: "Turn it sideways and prop it on the table. Anyone can scan the code to get your full card: what you are building, what you are looking for, what you can help with.",
      open: "Open the badge",
      exit: "Exit",
      scanHint: "Scan for my full card",
      draftWarning: "Your card is not published yet, so there is no code here and no image to share — anyone scanning an unpublished card just gets \"page not found\". Publish it and both appear.",
      publishCta: "Publish my card",
      hiddenWarning: "Your card is not showing on the wall right now, so there is no code here and no image to share. Message James in the group if that is unexpected.",
      keepAwakeNote: "The screen stays awake while this is open.",
      back: "← My card",
      exportCta: "Make a shareable image",
      exportAgain: "Make it again",
      exporting: "Making it…",
      exportLongPress: "Long-press the image below to save or forward it.",
      exportAlt: "Your card as an image — long-press to save",
      exportFailed: "That did not work. Try another browser.",
      checkedIn: "✓ You are checked in.",
    },

    notFound: {
      title: "This page does not exist.",
      body: "If you scanned a member card's QR code, that card may not be published yet, or has been taken down.",
      bodyEn: "如果你是扫名片二维码来的，这张名片可能还没发布。",
      home: "Home",
      members: "The member wall",
      my: "Check my signup",
    },

    login: {
      meta: { title: "Continue with WeChat · Vibe Thursday" },
      eyebrow: "Continue with WeChat",
      title: "Continue with WeChat",
      entry: "Continue with WeChat",
      entryHint: "Signed up before? It fills itself in. First time? Log in, then keep going below.",
      orFill: "or fill it in",
      firstTimeTitle: "First time?",
      firstTimeBody: "Just sign up — once you have, this WeChat remembers you.",
      firstTimeDesktop: "First time here? No need to scan — just fill in the signup form on this computer.",
      firstTimeCta: "Sign up",
      linkedBeforeTitle: "Signed up before?",
      bindTitle: "Link this WeChat?",
      bindBody: "This browser remembers you as {name}. Once linked, a new phone or a scan on a computer recognises you straight away.",
      bindCta: "Link to {name}",
      bindEntry: "Link WeChat so a new phone knows you too →",
      bindDone: "Linked.",
      desktopLede: "Scan with WeChat on your phone and pick the number shown under the code, and this computer is logged in. After that, signing up needs no name or WeChat ID.",
      qrWaiting: "Scan with WeChat on your phone, then pick this number on the phone:",
      qrExpired: "This code has expired.",
      qrRefresh: "Get a new code",
      qrDone: "Logged in — taking you back…",
      qrError: "The code did not load. Reload the page and try again.",
      startCta: "Log in with WeChat",
      startLede: "Inside WeChat, one tap is enough for the site to recognise you.",
      recognizedTitle: "Logged in with WeChat",
      recognizedAs: "✓ {name}",
      continue: "Continue",
      notMe: "Not me",
      linkTitle: "First time with WeChat",
      linkLede: "Enter the name and WeChat ID you signed up with, once, to link your earlier signup. From then on, opening the site in WeChat or scanning on a computer recognises you straight away.",
      name: "Name (as you signed up)",
      wechat: "WeChat ID",
      wechatHint: "The one you signed up with. Find your WeChat ID under WeChat → Me, next to \"WeChat ID:\". If you signed up with a phone number, use that.",
      linkSubmit: "Link my signup",
      linkedOk: "Linked. Opening the site in WeChat now recognises you.",
      notSignedUp: "Not signed up yet? Sign up first — that links it too.",
      signupCta: "Sign up",
      qrConfirmTitle: "Log in on a computer?",
      qrConfirmBody: "Only pick one if you just scanned the code on your own computer. If someone sent you this link, don't.",
      qrPinPrompt: "Which number is under the code on the computer's screen? Tap it to log in:",
      qrConfirmAs: "Log in as: {name}",
      qrConfirm: "Confirm",
      qrDoneTitle: "The computer is logged in",
      qrDoneBody: "You can go back to it now.",
      needWechatTitle: "Scan with WeChat on your phone",
      needWechatBody: "This code has to be opened inside WeChat to confirm the login.",
      phoneTitle: "Open this in WeChat to log in",
      phoneBody: "A phone browser can't log in with WeChat — WeChat only allows it inside its own app. Copy the link below, send it to yourself in WeChat (e.g. to File Transfer), and open it there: you'll be recognised automatically.",
      phoneCopy: "Copy link",
      phoneCopied: "Copied — paste it into WeChat and open it",
      phoneCopyFailed: "Couldn't copy — long-press the link above to copy it",
      orMy: "Or look yourself up by name and WeChat ID: ",
      orMyLink: "My signup",
      errors: {
        rate: "Too many tries — give it a while.",
        wechat: "WeChat did not recognise you. Tap \"Log in with WeChat\" and try again.",
        notfound: "No signup with that name and WeChat ID. The name has to match exactly; if you have not signed up yet, do that first.",
        name: "This WeChat ID signed up under a name starting \"{h}\" — try that.",
        unlinked: "This WeChat is not linked to a signup yet — enter your name and WeChat ID once.",
        expired: "That code has expired. Get a new one on the computer and scan again.",
        pin: "Wrong number — that code no longer works. Get a new one on the computer and scan again.",
        failed: "Something went wrong. Try again in a moment.",
      },
    },

    tuesday: {
      meta: {
        title: "Build Tuesday · Vibe Thursday",
        description: "Build Tuesday, online every Tuesday, 10:30–12:00 Sydney time: watch James build a real product live with AI, and hear which products make money and why. For co-creator members and mentors; no single tickets. A sister session of Vibe Thursday.",
      },
      eyebrow: "Build Tuesday",
      title: "Every Tuesday, online: watch James build a product with AI.",
      lede: "One morning, online. James builds a real product from scratch and talks through it as he goes, and why some products make money and others do not. For co-creator members and mentors.",
      chips: [`Tuesdays ${TUESDAY_ONLINE.start}–${TUESDAY_ONLINE.end}`, TUESDAY_ONLINE.en.where, "For members", "Four weeks a block"],
      cta: "Sign up for Tuesday",
      ctaMember: "Become a member →",
      sceneAlt: "A past session: one long table, laptops open (redrawn from a photo; faces replaced)",
      factsTitle: "Time, place and how to join",
      facts: [
        { label: "Time", value: `${TUESDAY_ONLINE.start}–${TUESDAY_ONLINE.end} Sydney time, mornings only` },
        { label: "Where", value: `${TUESDAY_ONLINE.en.where}. ${TUESDAY_ONLINE.en.howToJoin.replace(/\.$/, "")}` },
        { label: "Who", value: "Co-creator members (A$599 for four weeks) and mentors; no single tickets" },
        { label: "Signups", value: "Close at 8pm the night before, so the group can be set up in time" },
      ],
      whoTitle: "Who it is for",
      who: [
        "People who want to build a product with AI themselves: see the whole process once",
        "People building something and stuck on a step: see the same problem worked through",
        "Business owners: see how a product gets made and where the money comes from",
      ],
      formatTitle: "One morning: watch James build",
      format: [
        { time: "10:30–10:40", title: "Today's product", body: "What James is building today: who it is for, what it solves, how it will charge." },
        { time: "10:40–11:40", title: "Built live", body: "Built from scratch with AI, with why each step is done that way. Ask in the chat as you go." },
        { time: "11:40–12:00", title: "Why it makes money", body: "One or two real products taken apart: which make money and why. Then your questions." },
      ],
      stickyLabel: "Tuesday online · for members",
      memberUpsell: {
        title: "Want to come on Tuesdays? Become a member",
        body: "A$599 for one block of four Tuesdays, paid once, nothing more charged later. Four weeks is enough to build a product; the dates are on the membership page.",
        cta: "About membership",
      },
      compareTitle: "Tuesday or Thursday?",
      compareUnsure: "Not sure? Start with Thursday: free, in person, a good way to meet everyone. Become a member and come on Tuesday when you want to see a product built from start to finish with AI.",
      thursdayNote: "Thursday runs as usual in person in Chatswood, and you can come to both in the same week.",
      thursdayLink: "See Vibe Thursday",
      signupTitle: "Sign up",
      signupLede: "For co-creator members and mentors; signups close at 8pm the night before. Before it starts James adds you to that morning's WeChat group, and the Zoom link is posted there. Not a member yet? Join first.",
      signupLedeTrial: "Signups close at 8pm the night before. Before it starts James adds you to that morning's WeChat group, and the Zoom link is posted there.",
      trialNote: "{date} is an open trial — come even if you are not a member: pick that date when you sign up here, choose \"A need\" and write one line on what you most want AI to do for you; James picks one and builds it live. You'll be added to the WeChat group before it starts.",
      noSession: "This one has finished. The next date will be posted here once it is set.",
    },

    my: {
      meta: { title: "Mine · Vibe Thursday" },
      eyebrow: "Mine",
      title: "Your sign-ups, your card and who you are here, on one page.",
      lede: "Enter the name and WeChat ID you signed up with to see your sessions, change or cancel them, and write your card.",
      nameLabel: "Name",
      wechatLabel: "WeChat ID",
      wechatHint: "Exactly as you entered it when signing up; capitals do not matter.",
      lookup: "Find my signup",
      notFound: "Nothing found. The name and WeChat ID need to match what you signed up with — if it still does not work, message James in the group.",
      nameMismatch: "That WeChat ID is signed up, but under a different name — one that starts and ends like «{hint}». Maybe your English name or a nickname; type that one. Capitals and spaces do not matter.",
      rateLimited: "Too many tries. Give it a little while.",
      expired: "This page has expired (it lasts two hours). Just look yourself up again.",
      hello: "{name}, you are down for:",
      booked: "Booked",
      waitlisted: "Waitlist, #{n}",
      waitlistNote: "Waitlisted people come once James contacts them; if you have not heard, please move to the next Thursday.",
      feeMember: "Free",
      feeDue: "To pay: {amount}",
      feeClaimed: "Transfer noted, being checked",
      feePaid: "Paid",
      feePay: "Pay",
      memberBadge: "Co-creator member",
      rolesTitle: "Who you are here",
      roleMentor: "Mentor",
      roleVolunteer: "Volunteer",
      roleBuilder: "Co-builder",
      roleNone: "Signed up. Come to a Tuesday and settle on a project with someone, and the organiser will mark you a co-builder.",
      cardTitle: "Your card",
      cardPublished: "On the members wall.",
      cardDraft: "Written as a draft, not public yet.",
      cardNone: "No card yet. Write one so people know what you are building and looking for.",
      cardView: "See my card",
      cardEdit: "Edit / publish",
      cardCreate: "Write my card",
      dinnerAddTitle: "Stay for dinner: A${price} incl. GST, a main and a coffee",
      dinnerAddPick: "Pick a main",
      dinnerAddCta: "Add dinner and pay",
      dinnerPending: "Dinner seat awaiting payment",
      dinnerPaid: "Dinner paid — {dish}",
      dinnerWaitlisted: "Dinner is full — you are on its waitlist",
      doneDinnerWaitlist: "Dinner on {date} is full, so you are on its waitlist. You will hear from me if a seat opens.",
      none: "You are not down for any upcoming Thursdays.",
      past: "You have signed up for {n} earlier sessions.",
      cancel: "Cancel this one",
      cancelConfirm: "Yes, cancel",
      moveLabel: "Move to",
      moveSubmit: "Move",
      addTitle: "Sign up for another",
      addLabel: "Pick a Thursday",
      addSubmit: "Sign me up",
      doneCancel: "Cancelled {date}.",
      doneGave: "{date}, which you moved from, has been given up so someone else can have the place.",
      doneBooked: "You are booked for {date}.",
      doneWaitlist: "{date}'s seats are taken — you are #{n} on the waitlist. Come once you hear from me; if you do not, please move to the next one.",
      failed: "That did not go through. Try again, or message James in the group.",
      goHint: "Address, run of show and check-in are all at vibethursday.com/go.",
      another: "Look up someone else",
      meLink: "Change the date or cancel →",
      remembered: "This phone remembers you, so next time it opens straight here.",
      forget: "Not you? Tap here",
      validFor: "This page lasts two hours; after that, look yourself up again.",
    },

    deck: {
      meta: { title: "Cast · Vibe Thursday" },
      viewerMeta: { title: "Following · Vibe Thursday" },

      title: "Put it on everyone's phone",
      lede: "There is no projector in the room. Upload your slides, read out the room number, and when you swipe every phone on the table turns with you.",

      codeLabel: "Room",
      scanHint: "Scan to follow",
      orOpen: "or open",

      add: "Choose a PDF or images",
      addHint: "Keynote, PowerPoint, Google Slides and Figma all export a PDF in one keystroke — that is the easy path: one file, and the order is right by construction. Screenshots and exported images work too, in filename order.",
      reading: "Reading the PDF…",
      adding: "Uploading {done}/{total}…",
      slideCount: "{n} slides",
      clear: "Clear and start over",
      clearConfirm: "Delete every slide in this deck? The room number stays the same, so the QR code keeps working.",
      empty: "No slides yet.",

      preview: "What the room sees",
      previewHint: "That is the real size on a phone. If you cannot read it here, go back and make the type bigger — one point per slide beats everything else.",

      start: "Start presenting",
      exit: "Stop presenting",
      page: "{n} / {total}",
      viewers: "{n} phones following",
      viewersNone: "Nobody has scanned in yet",
      keepAwakeNote: "The screen stays awake while you are presenting.",

      failed: "That slide did not upload. Try it again.",
      tooLarge: "That image is too big. Use another one.",
      badType: "PDF, JPG, PNG or WebP only.",
      badFile: "That file could not be read. If it is a PDF, try exporting it again.",
      tooMany: "{n} slides is the limit.",

      prev: "Previous slide",
      next: "Next slide",
      follow: "Back to the presenter",
      following: "Following",
      waiting: "Waiting for the presenter's slides…",
      ahead: "The presenter has not reached this page",
      rotate: "Turn 90°",
      rotateBack: "Turn back",
      readHint: "Hard to read? Hit \"Turn 90°\", or pinch to zoom.",
      notFound: "No such room. Could the number have been misheard?",
    },

    /** Speaker brief (2026-11-19, speak.ts). See the Chinese block for the reasoning. */
    speak: {
      meta: { title: "Hand in your talk · Vibe Thursday" },
      invalid: "This link no longer opens: the morning may have passed, or you are not on this week's list. Message James on WeChat if that seems wrong.",
      eyebrow: "Opening share · hand-in",
      title: "Your opening share on {date}",
      themeLabel: "This week's theme",
      themeNone: "The theme is not set yet; it will show here. Meanwhile, prepare the one job in your trade you handed to AI.",
      greeting: "{name}, thank you for sharing. Every speaker this week does these four things:",
      rules: [
        "On theme: under this week's theme, which step in your trade went to AI, and what it saved.",
        "All four questions: how it was done before, the real numbers since, what did not work, whether others in your trade could copy it. Your own numbers.",
        "Real screenshots: the actual screens and results, not mocked-up chats.",
        "No selling from the front: anyone who wants to work with you talks to you afterwards; the host will say so after your talk.",
      ],
      questionsTitle: "The four questions",
      fields: {
        before: { label: "How it was done before", placeholder: "Who did it, how, and how long it took…" },
        numbers: { label: "The real numbers since AI took it", placeholder: "Hours to minutes, what it saves a month… what you measured yourself" },
        failed: { label: "What you tried that did not work", placeholder: "What did not work, and why" },
        copyable: { label: "Could others in your trade copy it?", placeholder: "Could an owner in the same trade do this tomorrow? Where would they get stuck?" },
      },
      save: "Save",
      saving: "Saving…",
      saved: "Saved",
      saveFailed: "That did not save. Try again.",
      slidesTitle: "Slides",
      slidesLede: "The slides you upload are Thursday's phone-follow room: everyone scans in and follows on their phone as you swipe, so nothing depends on a shared screen.",
      slidesTextNote: "The AI can only read the text in a PDF, not pictures. Slides that are all screenshots are read from your four answers only.",
      presenterLink: "On the day, turn pages with this link (it opens on any phone):",
      slidesUnavailable: "The slides room would not open just now. Try reloading; you can still write your answers.",
      reviewTitle: "Ask the AI to look",
      reviewLede: "It reads your talk against the four points above and gives one line on each. Advice only; it does not decide whether you speak, and you can ask again after changing things.",
      reviewDisclosure: "When you press it, your answers and the text of your slides are sent to the AI provider (DeepSeek).",
      reviewButton: "Save and ask the AI",
      reviewing: "The AI is reading, about ten seconds…",
      reviewOff: "The AI read is not switched on right now. Just hand in as usual.",
      reviewLeft: "{n} reads left for this morning.",
      reviewUsedUp: "No reads left for this morning. Your answers and slides still save.",
      reviewSpent: "The site has used today's AI reads. Try tomorrow, or just hand in.",
      reviewFailed: "The AI did not come back with an answer. Try again in a bit.",
      reviewEmpty: "Write something in the four questions first.",
      reviewAt: "Last read",
      reviewStale: "You have changed things since; you can ask again.",
      verdict: { ok: "Good to go", fix: "Worth a tweak" },
      items: {
        theme: "On theme",
        questions: "Four questions, real numbers",
        pitch: "Selling",
        conflict: "Clashes with the community or its courses",
        plain: "Clear to a business owner",
      },
    },
  },
} as const;

/**
 * One language's copy.
 *
 * Written as the union of the two authored bundles rather than as one of them:
 * a handful of values genuinely differ in type between the two — `emailRequired`
 * is false in Chinese and true in English — and collapsing to a single bundle
 * would type those as constants and quietly make one branch of the signup form
 * look dead.
 */
export type Copy = (typeof copy)["zh"] | (typeof copy)["en"];

/**
 * The copy for one language.
 *
 * Every page reads its strings through here rather than indexing `copy`
 * directly, because one of the three languages is not in `copy` at all.
 * Traditional is built once per process and then handed out: the conversion
 * walks a few hundred strings, which is nothing once and wasteful per request.
 */
let traditional: Copy | undefined;

export function getCopy(lang: Lang): Copy {
  if (lang === "en") return copy.en;
  if (lang === "zh") return copy.zh;

  if (!traditional) {
    // The cast is the price of `as const`: every string in the converted clone
    // is a different literal from the one the type names, so TypeScript cannot
    // see the result as the same shape however true that is at runtime.
    traditional = {
      ...deepTranslate(copy.zh),
      // Never converted — a BCP 47 tag is not prose, and `zh-CN` on a
      // Traditional page tells a screen reader the wrong pronunciation.
      htmlLang: "zh-Hant",
    } as unknown as Copy;
  }

  return traditional;
}
