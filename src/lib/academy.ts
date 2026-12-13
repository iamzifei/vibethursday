/**
 * 疯四AI学院 (2026-12-13): free, public lessons on the basic ideas of AI, for
 * people who have never touched any of it. Written so that everyone who comes
 * to a class starts from the same footing.
 *
 * Each lesson is data, not markdown alone: running text is mini-markdown (the
 * same subset as the blog), and the pictures that carry a lesson — a
 * comparison, a flow, the "box" an agent lives in, a table — are typed blocks
 * rendered by components. Every word sits in this file, so the Traditional
 * Chinese edition is one deepTranslate() away and a test can read it all.
 *
 * Plain words first. The audience reads on a phone, has no patience for long
 * paragraphs, and has never heard of a "model". Each lesson leads with one
 * sentence to remember and ends with three.
 *
 * Facts about prices and products change monthly. They are dated
 * (ACADEMY_CHECKED) and phrased as orders of magnitude, with "以官网为准".
 */

import { MEDIA_LESSONS } from "./academy-media.ts";
import { USE_LESSONS } from "./academy-use.ts";

/** When the facts in these lessons (prices, availability) were last checked. */
export const ACADEMY_CHECKED = "2026-12-13";

export type AcademyPart =
  /** Mini-markdown: paragraphs, `## ` headings, lists, **bold**, [links](/path). */
  | string
  | { tip: string; tone?: "ok" | "warn" }
  | { compare: { left: CompareSide; right: CompareSide } }
  | { cards: { title: string; text: string }[] }
  | { flow: { title: string; text: string }[] }
  | { box: { center: string; inside: string[]; insideLabel: string; outside: string[]; outsideLabel: string } }
  | { table: { head: string[]; rows: string[][] } }
  | { figure: { src: string; alt: string } }
  | { tools: string[] }
  /** Real screenshots with the thing to tap boxed in red, each with one sentence (phone-shaped, not 3:2). */
  | { shots: { img: string; text: string }[] };

export type CompareSide = { tag: string; text: string; good?: boolean };

export type Lesson = {
  slug: string;
  /** The short name on the index card. */
  short: string;
  title: string;
  /** Search and share description, one or two sentences. */
  description: string;
  /** The one sentence to remember, shown first. */
  oneLiner: string;
  coverAlt: string;
  body: AcademyPart[];
  /** Three things to remember, shown last. */
  recap: [string, string, string];
};

/** Where the lessons' pictures live. Each lesson's cover is /academy/<slug>.webp. */
export const ACADEMY_IMAGE_DIR = "/academy";

export const LESSONS: Lesson[] = [
  {
    slug: "start-here",
    short: "用 AI 之前：5 个动作 + 听懂这些词",
    title: "零号课：用 AI 之前，先会 5 个动作、听懂这些词",
    description: "用 AI 之前先会 5 个动作：截图、复制粘贴、找下载的文件、切换窗口、把字放大；再听懂这些词：网站、浏览器、App、客户端、本地和云端、上传下载、同步，以及 ChatGPT 网页版、手机 App、电脑版的区别。",
    oneLiner: "会 5 个动作，听懂几个词：什么是网页版、什么是客户端、什么叫本地。后面的课都跟得上。",
    coverAlt: "一位戴老花镜的长者在咖啡桌前一手拿手机、面前开着笔记本电脑，旁边一个年轻人凑过来教他",
    body: [
      "上课时大家最常卡住的，往往不是 AI，而是这几个小动作。先把它们练熟，后面会轻松很多。",
      "## ① 截图：把屏幕上的东西拍下来",
      {
        table: {
          head: ["设备", "怎么按"],
          rows: [
            ["iPhone（没有圆形主屏幕键的）", "右边的侧边键 + 左边的音量加，同时按一下"],
            ["iPhone（有圆形主屏幕键的）", "主屏幕键 + 侧边键，同时按一下"],
            ["安卓手机", "多数是电源键 + 音量减，同时按一下"],
            ["Mac 电脑", "⌘ + Shift + 4，再用鼠标框出要截的地方"],
            ["Windows 电脑", "Windows 键 + Shift + S，再框出要截的地方"],
          ],
        },
      },
      "## ② 复制、粘贴：把一段话搬到别处",
      {
        cards: [
          { title: "手机", text: "按住文字不放 → 拖动两头的蓝色小把手选中 → 点「拷贝」。到要放的地方，按住空白处 → 点「粘贴」。" },
          { title: "电脑", text: "用鼠标选中文字，按 Ctrl + C 复制，到要放的地方按 Ctrl + V 粘贴。Mac 把 Ctrl 换成 ⌘。" },
        ],
      },
      "## ③ 下载的文件去哪了",
      {
        table: {
          head: ["设备", "去这里找"],
          rows: [
            ["iPhone", "打开「文件」App → 找「下载」文件夹"],
            ["安卓手机", "打开「文件管理」→「Download」或「下载」"],
            ["电脑", "打开文件夹，左边找「下载」（Downloads）"],
            ["Chrome 浏览器", "右上角的向下箭头图标，点开就是刚下载的东西"],
          ],
        },
      },
      "## ④ 在几个 App、几个窗口之间切换",
      {
        table: {
          head: ["设备", "怎么切"],
          rows: [
            ["iPhone", "从屏幕最底下往上滑，停一下，左右滑动选 App"],
            ["安卓手机", "点屏幕下方的方块键，或者从底部往上滑停一下"],
            ["Mac 电脑", "按住 ⌘，再按 Tab"],
            ["Windows 电脑", "按住 Alt，再按 Tab"],
          ],
        },
      },
      "## ⑤ 字太小，放大",
      {
        cards: [
          { title: "整个手机的字", text: "设置 → 显示 / 显示与亮度 → 字体大小，往大调。" },
          { title: "网页上的字", text: "手机上用两根手指往外撑开；电脑上按 Ctrl + 加号（Mac 是 ⌘ + 加号），按 Ctrl + 0 恢复。" },
        ],
      },
      "## ⑥ 先听懂这些词",
      "上课、看教程时常听到这些词，其实都很简单：",
      {
        table: {
          head: ["词", "意思"],
          rows: [
            ["网站 / 网址", "网上的一个地方。网址就是它的门牌号，比如 chatgpt.com。"],
            ["浏览器", "用来打开网站的软件：Chrome、Safari、Edge。"],
            ["网页版", "不用安装，在浏览器里打开网址就能用的版本。"],
            ["App", "手机上从 App Store 或应用商店下载安装的软件。"],
            ["客户端 / 电脑版 / 桌面版", "下载安装到电脑上的软件，从桌面或开始菜单点开，不用开浏览器。"],
            ["本地", "就在你自己这台电脑或手机里。"],
            ["云端 / 线上", "在网上那家公司的电脑（服务器）里，换台设备登录也能看到。"],
            ["上传 / 下载", "上传：从你这里发到网上；下载：从网上存到你这里。"],
            ["账号 / 登录 / 同步", "同一个账号在网页、手机、电脑上登录，看到的是同一份聊天记录，这叫同步。"],
            ["插件 / 扩展", "给软件或浏览器加新功能的小工具，像给手机装 App。"],
          ],
        },
      },
      "## 本地和云端，有什么不一样",
      {
        compare: {
          left: { tag: "本地", text: "文件存在**你自己的电脑**里。没网也能打开；电脑坏了、丢了，东西可能就没了。" },
          right: { tag: "云端", text: "文件存在**网上**。换台手机、换台电脑登录就能看到；但要有网，资料也在别人的服务器上。", good: true },
        },
      },
      "## 同一个 ChatGPT，三种用法",
      {
        table: {
          head: ["用法", "怎么打开", "适合"],
          rows: [
            ["网页版", "浏览器里打开 chatgpt.com", "临时用、在别人电脑上用，不用安装"],
            ["手机 App", "App Store 搜「ChatGPT」安装", "随手问、拍照问、说话问"],
            ["电脑版（客户端）", "官网下载 Mac 或 Windows 版安装", "天天用；快捷键一按就能问，拖文件更方便"],
          ],
        },
      },
      "三种用法**用的是同一个账号**，聊天记录会同步：在手机上问过的，打开电脑版也能看到。",
      { tip: "为什么 Codex 只能装在电脑上？因为它要直接打开、修改**你电脑里（本地）**的文件。网页版只能看到你上传上去的东西。", tone: "ok" },
      { tip: "把这一页截图存在手机里，忘了就翻出来看。", tone: "ok" },
    ],
    recap: ["截图、复制粘贴，是跟 AI 交流最常用的两个动作。", "本地在你电脑里，云端在网上；网页版不用装，客户端要安装。", "同一个账号在网页、手机、电脑上，聊天记录是同步的。"],
  },
  {
    slug: "ai-basics",
    short: "AI 到底是什么",
    title: "AI 到底是什么？一个什么都学过、却不认识你的脑子",
    description: "零基础讲清 AI 是什么：大模型就是一个脑子，什么都学过，但不认识你。它有三个脾气：每次答得不一样、顺着你说、会一本正经地编。",
    oneLiner: "你平时用的 AI，是一个光秃秃的脑子：什么都学过，但对你家的事一无所知。",
    coverAlt: "咖啡馆的桌上放着一颗发光的大脑，一个人凑近好奇地看着它",
    body: [
      "你在手机上用的 ChatGPT、豆包、DeepSeek，里面都住着一个**大模型**。大模型就是 AI 的**脑子**。",
      "这个脑子读过整个互联网的书和文章，所以什么都能聊几句。但它**没见过你的客户、你的报价单、你的聊天记录**。",
      { tip: "打个比方：它像一个**硕士学历的婴儿**。什么都学过，可对你家的事一无所知。" },
      "## App 和模型，不是一回事",
      {
        compare: {
          left: { tag: "App（你点开的那个）", text: "ChatGPT、豆包、Claude、Gemini。像一家**餐厅**。" },
          right: { tag: "模型（后厨里的脑子）", text: "GPT、豆包大模型、Claude、Gemini。像餐厅里的**厨师**。", good: true },
        },
      },
      "同一家餐厅会换厨师（模型升级），也会有好几位厨师（快的、聪明的）。你不用记型号，记住**哪家餐厅**就够了。",
      "## AI 的三个脾气，用之前先知道",
      {
        cards: [
          { title: "① 像抽卡", text: "同一个问题问两次，答案不一样。不满意就让它再来一次。" },
          { title: "② 顺着你说", text: "你说「这个方案很好吧」，它多半说好。想听真话，就让它「挑毛病」。" },
          { title: "③ 会一本正经地编", text: "不知道的事，它也可能说得像真的。数字、日期、法规，一定要核对。" },
        ],
      },
      "## 怎么让它变聪明？",
      "答案不是换一个更贵的 AI，而是**给它你的资料、给它你的规矩**。后面几课讲的知识库、智能体、技能，都是在做这件事。",
    ],
    recap: [
      "大模型是脑子，App 是装着脑子的餐厅。",
      "它什么都学过，但不认识你：你的资料要你给它。",
      "它会抽卡、会顺着你、会编：重要的事自己核对。",
    ],
  },
  {
    slug: "knowledge-base",
    short: "什么是 AI 知识库",
    title: "什么是 AI 知识库？给你的资料请一位会读书的管理员",
    description: "零基础讲清 AI 知识库：知识库就是一个整理好的文件夹，AI 知识库就是让 AI 先翻你的资料再回答你，还能告诉你出处。",
    oneLiner: "知识库 = 你的资料；AI = 会读资料的助手。两个放一起，就是 AI 知识库。",
    coverAlt: "左边是塞满纸条的乱抽屉，右边同样的资料整齐地放进了小书架，一盏台灯像管理员一样照着",
    body: [
      "好东西都存了：微信收藏几百条，相册里一堆截图，备忘录东一句西一句。可要用的时候，**一个都找不到**。",
      "## 知识库是什么？",
      "一句话：**把零散的资料，集中放进一个整理好的地方。**它不是什么高科技，就是一个**整理得好的文件夹**。",
      {
        compare: {
          left: { tag: "没有知识库", text: "像家里的**杂物抽屉**：东西都在，但要翻半天，常常翻不到。" },
          right: { tag: "有了知识库", text: "像你自己的**小图书馆**：每本书有位置，想要哪本一拿就到。", good: true },
        },
      },
      "## 那 AI 知识库呢？",
      "就是给你的小图书馆，**请了一位会读书的 AI 管理员**。你问它问题，它先去翻你自己的资料，再回答你，还能告诉你答案出自哪一篇。",
      {
        compare: {
          left: { tag: "普通 AI", text: "你问：「我上次跟王总谈的价格是多少？」它说：「抱歉，我不知道。」" },
          right: { tag: "AI 知识库", text: "它说：「根据你 11 月 3 日的会议记录，报价是……」还附上出处。", good: true },
        },
      },
      "## 它是怎么运转的",
      {
        flow: [
          { title: "① 收集", text: "把资料放进一个文件夹：打字、复制、剪网页都行" },
          { title: "② 整理", text: "每篇起个好标题，放进对应的文件夹" },
          { title: "③ 提问", text: "用大白话问：「根据我的笔记……」" },
          { title: "④ AI 翻资料", text: "AI 自动找出相关的几篇来读" },
          { title: "⑤ 带出处回答", text: "答案 + 来自哪几篇" },
        ],
      },
      { tip: "你只需要管 ①②③。④⑤ 是 AI 的活。", tone: "ok" },
      "## 里面放什么？只放「你独有的」",
      "网上查得到的常识，AI 本来就知道，不用放。要放的是**别人没有、只有你有**的东西：",
      "- 你的客户资料、聊天里谈定的事\n- 你的报价单、案例、做过的方案\n- 你这一行的经验、踩过的坑\n- 带日期的规定和政策（AI 可能不知道最新的）",
      { tip: "AI 最擅长读**文字**。图片和扫描件它不一定读得到，重要的内容最好有一份文字版。", tone: "warn" },
      "想动手搭一个？下一课用 Obsidian 一步步做。",
    ],
    recap: [
      "知识库就是一个整理好的文件夹，不是高科技。",
      "AI 知识库 = 让 AI 先翻你的资料，再带出处回答。",
      "只放你独有的东西，常识不用放。",
    ],
  },
  {
    slug: "obsidian",
    short: "用 Obsidian 搭知识库",
    title: "用 Obsidian 搭你的 AI 知识库：7 步，跟着做",
    description: "Obsidian 零基础教程：下载安装、新建仓库、写第一篇笔记、把资料放进来、整理文件夹，最后接上 AI。附手机版 PDF 图解下载。",
    oneLiner: "Obsidian 是一个免费的记笔记软件，笔记都存在你自己电脑上，AI 最容易读懂。",
    coverAlt: "咖啡馆桌上一台打开的笔记本电脑，屏幕上的笔记卡片用细线连成星图，旁边放着一块紫色晶石",
    body: [
      "Obsidian（读作「奥比迪安」，意思是黑曜石）是一个**记笔记的软件**。为什么用它做知识库？",
      {
        cards: [
          { title: "个人使用免费", text: "下载就能用，不用注册，没有广告。" },
          { title: "资料在你自己电脑上", text: "不放在别人的服务器里，软件哪天不用了，笔记也还在。" },
          { title: "都是普通文本文件", text: "每篇笔记就是一个 .md 文件，AI 最容易读懂的格式。" },
          { title: "能装插件", text: "装一个 AI 插件，就能在笔记旁边直接问 AI。" },
        ],
      },
      "## 先认识 3 个词",
      {
        table: {
          head: ["词", "意思"],
          rows: [
            ["仓库（Vault）", "就是一个文件夹。一个仓库 = 一个知识库。"],
            ["笔记（Note）", "仓库里的一页纸，最好一篇只讲一件事。"],
            ["双链 [[ ]]", "在一篇笔记里指向另一篇，像便利贴上画的箭头。"],
          ],
        },
      },
      "## 7 步搭好",
      "1. **下载安装**：电脑浏览器打开 [obsidian.md](https://obsidian.md)，点下载按钮，像装微信一样一路「下一步」。它本来就免费，还自带中文，别下「破解版」。\n2. **新建仓库**：第一次打开，点「新建仓库」，起名「我的知识库」，位置选「文稿」，点「创建」。\n3. **认识界面**：左边是文件柜（所有笔记），中间是稿纸（在这写），左下角齿轮是设置。界面是英文的话：设置 → General → Language → 简体中文。\n4. **写第一篇**：按 Ctrl + N（苹果是 ⌘ + N）新建，像备忘录一样打字，**自动保存**。\n5. **把资料放进来**：直接打字、复制粘贴，或者把 PDF、Word 拖到左边。看到好文章，用官方浏览器插件 **Obsidian Web Clipper** 一键存。\n6. **简单整理**：建 4 个文件夹就够：收集箱 / 工作 / 学习 / 生活。标题写清楚：「2026-12-03 和王总谈报价」比「会议记录」好 100 倍。\n7. **接上 AI**：见下面三种方法。",
      "## 想让内容更清楚？记 3 个符号",
      {
        table: {
          head: ["你打的", "变成"],
          rows: [
            ["# 加空格", "大标题"],
            ["- 加空格", "一条条的列表"],
            ["[[ 笔记名 ]]", "连到另一篇笔记"],
          ],
        },
      },
      { tip: "不会也没关系：全部直接打字也完全可以，AI 照样读得懂。", tone: "ok" },
      "## 第 7 步：接上 AI 的三种方法",
      {
        cards: [
          { title: "方法一：复制给 AI（零门槛）", text: "打开相关的几篇笔记，复制，粘给你常用的 AI，说「根据上面的资料回答我……」。" },
          { title: "方法二：装 AI 插件（推荐）", text: "设置 → 第三方插件 → 关闭安全模式 → 浏览，搜 Copilot，安装并启用，模式选 Vault QA，它会自动翻整个仓库并标出处。要填一把 AI 的「钥匙」（API Key），请懂行的朋友帮你配一次。" },
          { title: "方法三：让干活的 AI 直接读文件夹", text: "Codex 这类能操作电脑文件的 AI，把你的仓库文件夹交给它就行。见第 7 课。" },
        ],
      },
      "## 常见问题",
      "- **要花钱吗？**个人使用免费。AI 那部分看你用哪家：复制给免费的 AI 不花钱；插件用 API Key 按用量付费。\n- **资料安全吗？**笔记存在你自己电脑上。但问 AI 时，相关内容会发给 AI 公司处理。密码、身份证号别放进来。\n- **手机能用吗？**有手机 App。电脑和手机同步，可以用官方付费同步，苹果用户也可以把仓库放在 iCloud。\n- **公司里用呢？**官方建议 2 人以上的公司用于工作时购买商业授权，以官网为准。",
      { tip: "想离线慢慢看？下载[手机版 PDF 图解](/academy/obsidian-guide.pdf)（23 页，竖屏）。", tone: "ok" },
    ],
    recap: [
      "去 obsidian.md 下载，新建一个仓库，就是你的知识库。",
      "一篇只讲一件事，标题写清楚。",
      "先用「复制给 AI」体验，好用再配插件。",
    ],
  },
  {
    slug: "agent",
    short: "什么是智能体",
    title: "什么是智能体？把 AI 的脑子装进一个箱子",
    description: "零基础讲清 AI 智能体（Agent）：聊天是你问一句它答一句，智能体是你给它一个目标，它自己想、做、看、改，直到做完交给你。",
    oneLiner: "聊天是你问一句它答一句；智能体是你给一个目标，它自己转圈把事做完。",
    coverAlt: "咖啡馆桌上一个打开的纸箱，里面有一颗发光的大脑和文件夹、小册子，几只机械小手从箱子里伸向电脑和手机",
    body: [
      "第 1 课说了，你平时用的 AI 只是一个**光秃秃的脑子**。想让它真的帮你干活，答案不是换一个更聪明的脑子，而是：",
      { tip: "把脑子**装进一个箱子**，给它配齐东西。这个箱子，就是**智能体**（英文 Agent）。" },
      "## 箱子里装了什么",
      {
        box: {
          center: "大模型（脑子）",
          insideLabel: "箱子里",
          inside: ["系统提示词：你是谁、为谁干活", "知识库：它知道什么", "技能：一件事怎么做", "规矩：什么不能做", "记忆：上次聊到哪"],
          outsideLabel: "伸出去的手脚",
          outside: ["连接器", "浏览器", "电脑文件", "手机"],
        },
      },
      "**手脚**，英文叫连接器（Connector）、插件，或者 MCP，意思都一样：让它**碰得到你的系统**，比如你的邮箱、日历、文件夹。",
      { tip: "手脚装得越多，规矩越要紧。能碰到你的邮箱，就要写清楚哪些信它不能自己发。", tone: "warn" },
      "## 聊天 vs 智能体：差在「转圈」",
      {
        compare: {
          left: { tag: "聊天", text: "你问一句，它答一句。下一步做什么，要你来想。" },
          right: { tag: "智能体", text: "你给一个目标，它自己**转圈**：想一步、做一步、看结果，不对就改，直到做完交给你确认。", good: true },
        },
      },
      {
        flow: [
          { title: "你给目标", text: "「把这 30 份客户反馈整理成一页报告」" },
          { title: "它想", text: "先读文件，再分类，再写" },
          { title: "它做", text: "打开文件、提取要点" },
          { title: "它看", text: "检查有没有漏的、对不对" },
          { title: "交给你", text: "你看一遍，拍板" },
        ],
      },
      "## 把它当实习生来带",
      "智能体最像一个**新来的实习生**。头几次你带着它做，看它哪里做得不对，把规矩写下来。跑过了实习期，再给它更多权限。",
      "## 哪里能用到智能体？",
      "- **豆包电脑版**的「工作任务」：国内新手首选\n- **Codex**（ChatGPT 家的）、**Claude Code**（Claude 家的）：能直接操作你电脑里的文件\n- 很多 App 里叫「Agent 模式」「任务」「深度研究」的功能，也是智能体",
      { tools: ["codex", "doubao", "chatgpt", "claude"] },
      { tip: "给智能体装上技能，它就会按你的方法干活。动手装一套：[AI 钥匙安装和使用](/academy/aikey-install)。", tone: "ok" },
    ],
    recap: [
      "智能体 = 脑子 + 箱子里的东西 + 伸出去的手脚。",
      "它和聊天的区别是会自己转圈，把一件事做完。",
      "手脚越多，规矩越要紧；当实习生来带。",
    ],
  },
  {
    slug: "skills",
    short: "什么是技能",
    title: "什么是技能（Skill）？给 AI 的一本岗位手册",
    description: "零基础讲清 AI 技能（Agent Skills / SKILL.md）：技能就是写给 AI 的岗位手册，一件事怎么做写清楚，装好以后一句话它就照着做。",
    oneLiner: "技能就是你写给 AI 的岗位手册：一件事怎么做，写一次，以后一句话它就照着做。",
    coverAlt: "一位新员工在咖啡馆里照着一本贴满书签的厚手册做事，一位老师傅在旁边微笑看着",
    body: [
      "你招了一个新员工，很聪明，但不了解你的规矩。你会怎么做？给他一本**岗位手册**。",
      { tip: "**技能（Skill）就是写给 AI 的岗位手册。**装好以后，你说一句「帮我写这周的朋友圈」，它就翻到手册那一页，照着做。" },
      "## 一个技能长什么样",
      "一个技能就是**一个文件夹**，里面有一份叫 SKILL.md 的说明书：",
      {
        cards: [
          { title: "最上面几行", text: "它叫什么、什么时候该用它。比如「写朋友圈：当我说要发朋友圈时使用」。" },
          { title: "下面的正文", text: "用到它时怎么干：先做什么、后做什么、什么语气、哪些词不能用、要几张图。" },
          { title: "可以附带", text: "参考范文、模板、表格，它需要的时候自己去翻。" },
        ],
      },
      "## 知识库、技能、规矩，怎么分？",
      {
        table: {
          head: ["放哪", "管什么", "例子"],
          rows: [
            ["知识库", "是什么", "客户资料、报价单、案例"],
            ["技能", "怎么做", "写报价的步骤、回复客户的流程（SOP）"],
            ["规矩", "不能做什么", "不承诺退款、不报底价"],
          ],
        },
      },
      "所以，你公司的 SOP（标准流程）是「怎么做」，它是**技能**，不是知识库。",
      "## 三件要知道的事",
      {
        cards: [
          { title: "技能只在「干活模式」里有用", text: "在普通聊天里说「请用某某技能」，它多半只是在假装用。要装在 Codex、Claude Code、豆包电脑版这类会干活的 AI 里。" },
          { title: "技能是带得走的", text: "技能不绑定某一家 AI。写好一次，换一个 AI 也能装。很多工具都支持同一种写法。" },
          { title: "技能不用自己从零写", text: "把你做这件事的步骤，用大白话说给 AI 听，让它帮你整理成技能。" },
        ],
      },
      { tip: "一个好习惯：**同一个要求说到第二遍，就把它写进技能。**", tone: "ok" },
      "技能这种写法是 Anthropic（Claude 的公司）在 2025 年底推出的，后来成了一个开放标准，Codex、Cursor 等工具都在用。",
      { tip: "想马上动手装一套？看[动手装一个技能：AI 钥匙](/academy/aikey-install)，Windows 和 Mac 一步一步写好了，没有 npx、不能联网也有办法。", tone: "ok" },
    ],
    recap: [
      "技能 = 岗位手册：一个文件夹 + 一份 SKILL.md。",
      "知识库管「是什么」，技能管「怎么做」，规矩管「不能做什么」。",
      "装在会干活的 AI 里才有用；说第二遍的事，就写成技能。",
    ],
  },
  {
    slug: "harness",
    short: "什么是 Harness",
    title: "什么是 Harness Engineering？给一匹有劲的马套上马具",
    description: "零基础讲清 Harness Engineering（马具工程）：不去改 AI 模型本身，而是设计它周围的一切，让它每次都往你要的方向拉。",
    oneLiner: "马具不是让马更聪明，是让它每次都往对的方向拉。",
    coverAlt: "左边一匹马在田野里乱跑，右边同一匹马套上马具，沿着悉尼海港的路拉着小车，一个人牵着缰绳",
    body: [
      "Harness 的意思是**马具**：马身上那一整套，缰绳、挽具、车辕。",
      {
        compare: {
          left: { tag: "没套马具", text: "一匹力气很大的马在乱跑。劲很大，但你用不上。" },
          right: { tag: "套上马具", text: "同一匹马，在稳稳地拉车，往你要的方向走。", good: true },
        },
      },
      "**大模型就是这匹马。**我们要做的不是让马更有劲（那是 AI 公司的事），而是**给它套上马具**。",
      "## 马具包括什么？",
      "不去改模型本身，而是设计它**周围的一切**：",
      {
        cards: [
          { title: "它知道什么", text: "知识库：给它你的资料。" },
          { title: "它按什么规矩做", text: "技能 + 规矩：怎么做、不能做什么。" },
          { title: "它怎么把一件事跑完", text: "智能体的转圈：想、做、看、改。" },
          { title: "哪些东西不许碰", text: "权限：能读哪些文件，能不能自己发邮件。" },
          { title: "做完怎么检查", text: "让它自己核对，或者交给另一个 AI 复查。" },
        ],
      },
      "所以你看，前面几课讲的知识库、智能体、技能，**合起来就是马具**。",
      "## 两件一定要记住的事",
      { tip: "马具让出错**变少、变得可以预期**，但不会变成零。它不能让 AI 不出错。", tone: "warn" },
      { tip: "凡是对外的、要拍板的，最后一道永远是你。它负责把 80 分的草稿交给你，你负责最后那 20 分。", tone: "ok" },
      "## 这个词是哪来的",
      "2026 年 2 月，OpenAI 发了一篇文章叫《Harness engineering》，讲他们怎么让 AI 自己写软件，这个词就火了。业内现在的说法是：**智能体 = 模型 + 马具**。Martin Fowler 网站上的一篇文章说得更直白：harness 指的是「AI 智能体里，除了模型本身以外的一切」。",
      "这个词你听懂一次就够了，平时用不上。真正要做的，还是前面那几件事：整理资料、写技能、定规矩、最后自己把关。",
    ],
    recap: [
      "模型是马，马具是模型周围的一切：资料、技能、规矩、权限、检查。",
      "马具让 AI 少出错、可预期，但不会不出错。",
      "对外的、要拍板的，最后一道永远是你。",
    ],
  },
  {
    slug: "codex-vs-chatgpt",
    short: "Codex 和 ChatGPT",
    title: "Codex 和 ChatGPT 有什么区别？一个陪你聊，一个替你干",
    description: "零基础讲清 OpenAI Codex 和 ChatGPT 的区别：同一个账号，ChatGPT 负责聊天，Codex 是能直接操作你电脑文件、把事做完的智能体。",
    oneLiner: "同一家公司、同一个账号：ChatGPT 陪你聊，Codex 替你干。",
    coverAlt: "咖啡馆里左边一个助手在和人喝咖啡聊天，右边另一个助手卷起袖子在工作台前做东西",
    body: [
      "很多人听说「用 Codex 干活」，第一反应是：那不就是 ChatGPT 吗？",
      "它们是**同一家公司（OpenAI）**的，用**同一个账号登录**，ChatGPT Plus 会员里就包含 Codex。但它们干的活不一样。",
      {
        compare: {
          left: { tag: "ChatGPT", text: "**聊天的人。**你问它答，写一段文字、出个主意、改一句话。做出来的东西，要你自己复制拿去用。" },
          right: { tag: "Codex", text: "**干活的人。**你给它一个文件夹和一个目标，它自己打开文件、读、改、做，做完给你看。", good: true },
        },
      },
      "用第 4 课的话说：ChatGPT 是一个脑子；Codex 是**别人已经装好的箱子**，一个能干的临时工。",
      "## 什么时候用哪个",
      {
        table: {
          head: ["你要做的事", "用哪个"],
          rows: [
            ["问个问题、出个主意、改一段文字", "ChatGPT"],
            ["在手机上随手用、拍照问问题", "ChatGPT"],
            ["整理一整个文件夹的资料", "Codex"],
            ["批量改几十份文档、做一份报告", "Codex"],
            ["用你装好的技能干活", "Codex"],
            ["做一个小网站、小工具", "Codex"],
          ],
        },
      },
      "## 怎么开始用 Codex",
      "1. 用你的 ChatGPT 账号（建议 Plus 会员，免费版只有很少的额度）。\n2. 打开 chatgpt.com/codex，下载**电脑版 App**（苹果和 Windows 都有），用 ChatGPT 账号登录。\n3. 选一个文件夹给它（比如你的 Obsidian 仓库），用大白话说你要它做什么。\n4. 它做的每一步都会给你看，要改文件前会问你。看完再确认。",
      { tip: "先给它一个**复制出来的**文件夹练手，别一上来就把唯一的一份重要资料交给它。", tone: "warn" },
      { tip: "装好 Codex 以后，可以马上给它装一套技能试试：[AI 钥匙安装和使用](/academy/aikey-install)。", tone: "ok" },
      "## 别家也有一样的组合",
      "Claude 家也是这样：**Claude** 负责聊天，**Claude Code** 负责干活。豆包电脑版里的「工作任务」也是同一个思路。",
      { tools: ["chatgpt", "codex", "claude", "doubao"] },
    ],
    recap: [
      "同一个账号：ChatGPT 聊天，Codex 干活。",
      "Codex 能直接读改你电脑里的文件，把一件事做完。",
      "先拿复制出来的文件夹练手，重要的东西最后自己确认。",
    ],
  },
  {
    slug: "which-ai",
    short: "做什么用什么 AI",
    title: "做什么用什么 AI？文字、图片、视频、声音，各有各的强项",
    description: "零基础讲清不同 AI 模型能干什么：写文字用哪个、做图用哪个、做视频用哪个、配音做音乐用哪个，以及各自的强项。",
    oneLiner: "没有一个 AI 什么都最强：写字、做图、做视频、做声音，各找各的。",
    coverAlt: "木工作台上一字排开钢笔、画笔和颜料、小相机、麦克风，音符从上面飘起来",
    body: [
      "AI 不止会聊天。按「产出什么」分，常用的有四类：",
      {
        cards: [
          { title: "文字类", text: "写文案、回邮件、总结资料、出主意、写代码。就是你平时聊天的那些。" },
          { title: "图片类", text: "一句话出图、改图、换背景、做海报和封面。" },
          { title: "视频类", text: "一句话或一张图生成几秒到几十秒的视频。" },
          { title: "声音类", text: "文字变配音、克隆声音、一句话写一首歌、录音变文字。" },
        ],
      },
      "## 文字：几家大的都够用",
      "ChatGPT、Claude、Gemini、DeepSeek、豆包、Kimi，日常写东西都够用。差别不大，**挑一个用顺手就行**。粗略的印象：",
      "- **Claude**：写长文、写得像人，适合当写作助手\n- **ChatGPT**：功能最全，能聊能画能干活\n- **Gemini**：和谷歌全家桶（邮箱、文档、YouTube）连得好\n- **DeepSeek**：免费、推理强\n- **Kimi**：读长文件、读很多份资料\n- **豆包**：国内最好上手，手机电脑都有",
      { tip: "模型不重要，**你给它的资料和技能才重要**。这活一个「本科生」就能干，就别花钱请「博士」。", tone: "ok" },
      "## 图片：看你要什么",
      {
        table: {
          head: ["想做", "可以试"],
          rows: [
            ["带中文、英文字的海报", "ChatGPT 生图"],
            ["改一张照片、换背景、人物不走样", "Gemini（Nano Banana）"],
            ["好看、有艺术感的图", "Midjourney（没有免费版）"],
            ["国内常用、中文提示好写", "即梦（海外叫 Dreamina）"],
          ],
        },
      },
      "## 视频：先想清楚是「生成」还是「剪」",
      {
        compare: {
          left: { tag: "从无到有：生成视频", text: "手上没有素材，一句话或一张图变出视频。用可灵、即梦（Seedance）、谷歌 Veo。最费钱，按积分算。" },
          right: { tag: "已有素材：剪视频", text: "你拍好了，要剪辑、加字幕、配乐。用剪映 / CapCut，或者用聊天就能剪的 ChatCut。", good: true },
        },
      },
      "大多数小生意的视频，其实是**第二种**：自己拍，AI 帮你剪、加字幕。生成视频适合做空镜、做创意，不适合拍你的真实产品。",
      { tip: "已经买了 ChatGPT 或 Claude 会员？可以让它们来指挥 ChatCut 剪，不用再多付一份 AI 钱：[ChatCut 电脑版 + 你的 Codex / Claude](/academy/chatcut-desktop)。", tone: "ok" },
      { tip: "OpenAI 的视频 App Sora 已经在 2026 年 4 月关闭了。网上旧教程还在推荐它，别找了。", tone: "warn" },
      "## 声音",
      "- **配音、克隆声音**：ElevenLabs\n- **一句话写一首歌**：Suno\n- **录音变文字、会议纪要**：飞书妙记\n- **把资料变成一段双人播客**：Gemini Notebook（原 NotebookLM）",
      "每个工具怎么下载、怎么注册、收不收费，都在[工具手册](/academy/tools)里。",
    ],
    recap: [
      "文字、图片、视频、声音，各有擅长的工具。",
      "写字的几家都够用，挑一个用顺手；模型不如资料和技能重要。",
      "视频先分清：从无到有用生成，已有素材用剪辑。",
    ],
  },
  {
    slug: "tools-map",
    short: "AI 工具地图",
    title: "AI 工具地图：国内国外，在澳洲该用哪些？",
    description: "一张表看懂国内和海外的 AI 工具：聊天、干活、做图、做视频、剪视频、配音、会议纪要各用什么，在澳洲能不能用、要不要中国手机号。",
    oneLiner: "在澳洲，海外工具直接能用；国内工具多数要中国手机号。各挑一个就够。",
    coverAlt: "咖啡馆桌上摊开一张手绘地图，上面摆着钢笔、画笔、相机、麦克风形状的小木块",
    body: [
      "AI 工具太多，别想全用。按你要做的事，**每一行挑一个**就够了。",
      {
        table: {
          head: ["要做的事", "海外（澳洲直接用）", "国内"],
          rows: [
            ["聊天、写东西", "ChatGPT · Claude · Gemini", "豆包 · DeepSeek · Kimi"],
            ["让 AI 干活（智能体）", "Codex · Claude Code", "豆包电脑版"],
            ["读资料、资料问答", "Gemini Notebook", "Kimi"],
            ["做图", "ChatGPT · Gemini · Midjourney", "即梦"],
            ["生成视频", "可灵国际版 · Gemini（Veo）", "可灵 · 即梦"],
            ["剪视频、加字幕", "CapCut · ChatCut", "剪映"],
            ["配音、做音乐", "ElevenLabs · Suno", "剪映配音"],
            ["录音变文字", "Lark 妙记（付费档）", "飞书妙记"],
            ["知识库", "Obsidian", "Obsidian"],
          ],
        },
      },
      "## 在澳洲用国内工具，要注意",
      "- **豆包、元宝**这类 App，注册基本要中国 +86 手机号（豆包有海外版 Dola，但不是同一个产品）\n- **DeepSeek、Kimi** 有网页版，海外也能打开\n- 剪映和即梦在海外有对应的国际版：**CapCut**、**Dreamina**，用邮箱就能注册",
      "## 在国内用海外工具，要注意",
      "ChatGPT、Claude、Gemini 这些在中国大陆打不开。在澳洲没有这个问题，直接用。",
      { tip: "新手建议：**一个聊天的 + 一个干活的**，够用一年。比如 ChatGPT + Codex，或者豆包 + 豆包电脑版。", tone: "ok" },
      "## 每个工具的上手教程",
      "点下面任意一个，看怎么下载、怎么注册、收不收费、第一次怎么用：",
      { tools: ["chatgpt", "claude", "gemini", "deepseek", "doubao", "kimi", "codex", "obsidian", "notebooklm", "feishu-minutes", "jimeng", "midjourney", "kling", "capcut", "chatcut", "elevenlabs", "suno"] },
    ],
    recap: [
      "每一行挑一个就够，别全装。",
      "海外工具在澳洲直接用；国内工具多数要 +86 手机号。",
      "一个聊天的 + 一个干活的，够用一年。",
    ],
  },
  {
    slug: "free-vs-paid",
    short: "免费还是付费",
    title: "哪些 AI 免费，哪些要花钱？先别急着买会员",
    description: "零基础讲清 AI 工具怎么收费：免费版能做什么、会员大概多少钱、按用量付费是什么意思，以及什么时候才值得花钱。",
    oneLiner: "几乎每家都有免费版，够你学。确定天天要用了，再买一个。",
    coverAlt: "咖啡馆桌上一边是几小碟免费试吃，一边是一整份丰盛的套餐和一小罐硬币，一个人托着下巴在想",
    body: [
      "先说结论：**学习阶段，免费版完全够用。**",
      "## AI 收费，就三种方式",
      {
        cards: [
          { title: "① 免费版", text: "有次数限制，忙的时候要排队，高级功能少。ChatGPT、Claude、Gemini、豆包、DeepSeek、Kimi 都有。" },
          { title: "② 包月会员", text: "像健身房月卡。主流的一档大约每月 20 美元（ChatGPT Plus、Claude Pro、Google AI Pro 都在这个价位），重度用户的高档在每月 100–200 美元。" },
          { title: "③ 按用量付费", text: "像交水电费，用多少付多少。给插件填的 API Key、做视频用的积分，都是这种。" },
        ],
      },
      "## 免费的和付费的，差在哪？",
      {
        compare: {
          left: { tag: "免费版", text: "能聊天、能写、能出几张图。次数用完要等；一用技能、做视频，就要排队或者不给用。" },
          right: { tag: "付费会员", text: "额度多、速度快，能用最新最聪明的模型，能用「干活」功能（比如 Codex）。", good: true },
        },
      },
      "## 大致的情况（截至 2026 年 12 月）",
      {
        table: {
          head: ["工具", "免费", "付费"],
          rows: [
            ["DeepSeek", "App 和网页都免费", "没有会员，只有给开发者的按量付费"],
            ["豆包", "基础功能免费", "有会员档（人民币计价）"],
            ["ChatGPT / Claude / Gemini", "有免费版，有限额", "约 20 美元/月起"],
            ["Codex", "免费版有少量额度", "ChatGPT Plus 起包含"],
            ["Midjourney", "没有免费版", "约 10 美元/月起"],
            ["做视频（可灵、即梦等）", "每天送少量积分", "按积分买，最费钱"],
            ["Obsidian", "个人使用免费", "同步和公司授权另收费"],
          ],
        },
      },
      { tip: "价格常变，在澳洲买还可能显示澳元。**一律以官网为准。**", tone: "warn" },
      "## 什么时候才值得花钱",
      "1. **先别买。**用免费额度把这几课的事都试一遍。\n2. 发现**天天都在用、天天被限额卡住**，再买一个。\n3. 只买**一个**：聊天和干活能在同一个会员里解决最好（比如 ChatGPT Plus 同时包含 Codex）。\n4. 上课、赶工的时候值得付：免费版一用技能就排队，等不起。",
      "## 花钱前看三件事",
      {
        cards: [
          { title: "关掉自动续费", text: "很多工具默认每月自动扣款。买完先去设置里看一眼。" },
          { title: "积分会不会过期", text: "视频、图片工具的积分，很多当月不用就清零。" },
          { title: "能不能商用", text: "做出来的图、视频、音乐要拿去做生意，先看它的条款允不允许。" },
        ],
      },
    ],
    recap: [
      "学习阶段，免费版就够。",
      "主流会员约 20 美元/月；视频按积分算，最费钱。",
      "花钱前：关自动续费、看积分期限、看能不能商用。",
    ],
  },
];

/** Every lesson page: the AI basics, 用好 AI and the 自媒体 branch (2026-12-13), one URL space under /academy. */
export const ALL_LESSONS: Lesson[] = [...LESSONS, ...USE_LESSONS, ...MEDIA_LESSONS];

/** The series a lesson belongs to: numbering and next/previous stay inside it. */
export function track(slug: string): { id: "ai" | "use" | "media"; lessons: Lesson[] } {
  if (MEDIA_LESSONS.some((item) => item.slug === slug)) return { id: "media", lessons: MEDIA_LESSONS };
  if (USE_LESSONS.some((item) => item.slug === slug)) return { id: "use", lessons: USE_LESSONS };
  return { id: "ai", lessons: LESSONS };
}

/**
 * The AI basics open with lesson 00 (start-here, 2026-12-13), so the ten that
 * were published first keep the numbers 01–10 already printed in handouts.
 */
function firstNumber(id: string): number {
  return id === "ai" ? 0 : 1;
}

/** How many numbered lessons a series has (lesson 00 is not counted). */
export function seriesLength(slug: string): number {
  const t = track(slug);
  return t.lessons.length - (firstNumber(t.id) === 0 ? 1 : 0);
}

/** A lesson by its slug, or undefined. */
export function lesson(slug: string): Lesson | undefined {
  return ALL_LESSONS.find((item) => item.slug === slug);
}

/** The lesson before and after this one in its own series. */
export function neighbours(slug: string): { prev?: Lesson; next?: Lesson } {
  const { lessons } = track(slug);
  const index = lessons.findIndex((item) => item.slug === slug);
  if (index < 0) return {};
  return { prev: lessons[index - 1], next: lessons[index + 1] };
}

/** "01" for the first lesson of its series. */
export function lessonNumber(slug: string): string {
  const t = track(slug);
  return String(t.lessons.findIndex((item) => item.slug === slug) + firstNumber(t.id)).padStart(2, "0");
}

/** The learning path on the index: which lessons make up each stage. */
export const ACADEMY_PATH: { title: string; text: string; slugs: string[] }[] = [
  { title: "开始之前", text: "5 个基本动作，听懂网页版、客户端、本地这些词", slugs: ["start-here"] },
  { title: "认识 AI", text: "它是什么、有什么脾气", slugs: ["ai-basics"] },
  { title: "管好你的资料", text: "知识库，用 Obsidian 搭一个", slugs: ["knowledge-base", "obsidian"] },
  { title: "让 AI 替你干活", text: "智能体、技能、马具、Codex", slugs: ["agent", "skills", "harness", "codex-vs-chatgpt"] },
  { title: "选对工具", text: "做什么用什么、国内国外、花不花钱", slugs: ["which-ai", "tools-map", "free-vs-paid"] },
];
