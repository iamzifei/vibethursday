/**
 * The tool handbook of 疯四AI学院 (2026-12-13): for each tool, where to get
 * it, how to sign up from Australia, what is free, what it costs, and the
 * first useful thing to do with it.
 *
 * ⚠️ Every price and availability line here was checked on TOOLS_CHECKED
 * against the tool's own site where it could be read, and phrased as "约" or
 * "起" where only secondary sources agreed. These go stale within months:
 * re-check before quoting any of them in class, and change TOOLS_CHECKED when
 * you do. Prices are in the currency the source gave (Australian prices where
 * the official page showed them to an Australian visitor).
 */

export const TOOLS_CHECKED = "2026-12-13";

export type ToolGroup = "chat" | "work" | "notes" | "image" | "video" | "audio";

export const TOOL_GROUPS: { id: ToolGroup; title: string }[] = [
  { id: "chat", title: "聊天、写东西" },
  { id: "work", title: "让 AI 替你干活" },
  { id: "notes", title: "资料、笔记、会议" },
  { id: "image", title: "做图" },
  { id: "video", title: "做视频、剪视频" },
  { id: "audio", title: "配音、做音乐" },
];

export type Tool = {
  slug: string;
  name: string;
  group: ToolGroup;
  /** 海外 = works from Australia with an ordinary account; 国内 = made for mainland China. */
  origin: "海外" | "国内";
  oneLiner: string;
  /** The official page to open (https only). */
  url: string;
  platforms: string;
  signup: string;
  free: string;
  paid: string;
  steps: string[];
  /**
   * The picture manual (2026-12-13): real screenshots with the one thing to
   * tap boxed in red and numbered, at /academy/tools/<slug>-<n>.webp, each
   * with one short sentence in large type. Taken logged out, so no account
   * details are in any of them.
   */
  guide?: { img: string; text: string }[];
  watchOut: string;
  /** The lesson that explains the idea behind this tool, if any. */
  lesson?: string;
};

export const ACADEMY_TOOLS: Tool[] = [
  {
    slug: "chatgpt",
    name: "ChatGPT",
    group: "chat",
    origin: "海外",
    oneLiner: "功能最全的 AI 助手：能聊、能写、能看图、能画图。",
    url: "https://chatgpt.com",
    platforms: "网页、iPhone、安卓、Mac、Windows。App Store 搜「ChatGPT」，开发者是 OpenAI。",
    signup: "用邮箱、Google、Apple 或微软账号注册。在澳洲直接能用，不需要中国手机号。",
    free: "可以免费聊天；上传文件、画图、语音、深度研究有次数限制。",
    paid: "Go 约 8 美元/月，Plus 约 20 美元/月（在澳洲 App Store 约 A$29.99），Pro 100 美元/月起。Plus 里包含 Codex。",
    steps: [
      "打开 chatgpt.com，或者下载手机 App，登录。",
      "在底部输入框打：「帮我写一段给客户的道歉短信，语气诚恳，60 字以内」。",
      "按回车，不满意就说「再短一点」「语气轻松一点」。",
      "点答案下面的复制按钮，粘到微信里。",
    ],
    guide: [
      { img: "/academy/tools/chatgpt-1.webp", text: "打开 chatgpt.com，点中间这个框。" },
      { img: "/academy/tools/chatgpt-2.webp", text: "打字说你要什么，然后点这个箭头发送。" },
      { img: "/academy/tools/chatgpt-3.webp", text: "答案出来了。点这个按钮就复制好了，去微信里粘贴。" },
      { img: "/academy/tools/chatgpt-4.webp", text: "想保存聊天记录：点右上角「登录」，用 Google 或邮箱注册。" },
    ],
    watchOut: "在 iPhone 里买的会员，要去 iPhone 的「设置 → Apple 账户 → 订阅」里取消，在网页上取消不掉。",
    lesson: "codex-vs-chatgpt",
  },
  {
    slug: "claude",
    name: "Claude",
    group: "chat",
    origin: "海外",
    oneLiner: "写东西最像人的 AI，适合写长文、读合同、当写作助手。",
    url: "https://claude.ai",
    platforms: "网页、iPhone、安卓、Mac、Windows。App Store 搜「Claude by Anthropic」。",
    signup: "用邮箱或 Google 注册，还要验证一次手机号，澳洲手机号可以用（网络电话号码不行）。",
    free: "免费版能聊天、联网搜索、上传文件，每 5 小时和每周有用量上限。",
    paid: "Pro 约 20 美元/月（按年付约 17 美元/月），Max 100 美元/月起。Claude Code 要 Pro 以上。",
    steps: [
      "打开 claude.ai，注册并验证手机号。",
      "点输入框旁边的回形针，上传一份 PDF 合同或报价单。",
      "输入：「用 5 句话告诉我这份文件里对我不利的地方」。",
      "按回车，看完再追问它说的那一条在哪一页。",
    ],
    guide: [
      { img: "/academy/tools/claude-1.webp", text: "打开 claude.ai，点「使用 Google 继续」最省事。" },
      { img: "/academy/tools/claude-2.webp", text: "没有 Google 账号？在这里填邮箱，再点下面的黑色按钮。" },
      { img: "/academy/tools/claude-3.webp", text: "登录后，在下面这个框里打字，说你要它做什么。" },
      { img: "/academy/tools/claude-4.webp", text: "打完字，点这个橙色箭头发送。" },
      { img: "/academy/tools/claude-5.webp", text: "答案出来了。点这个按钮就复制好了。" },
    ],
    watchOut: "注册时绑的手机号以后改不了，用一个你长期会用的号码。",
    lesson: "codex-vs-chatgpt",
  },
  {
    slug: "gemini",
    name: "Google Gemini",
    group: "chat",
    origin: "海外",
    oneLiner: "谷歌的 AI，改图很强，和 Gmail、谷歌文档、YouTube 连得好。",
    url: "https://gemini.google.com",
    platforms: "网页、iPhone（搜「Google Gemini」）、安卓（搜「Gemini」）。",
    signup: "有一个 Google 账号（Gmail）就能用，澳洲直接能用。",
    free: "免费版能聊天、生成和修改图片（Nano Banana）、做深度研究、语音对话，还有少量做视频的额度。",
    paid: "澳洲价：AI Plus 约 A$7.99/月，AI Pro 约 A$32.99/月，Ultra 约 A$149.99/月起。",
    steps: [
      "打开 gemini.google.com，用 Gmail 登录。",
      "点 + 号，上传一张你店面或产品的照片。",
      "输入：「把这张图改成圣诞节装饰的风格，产品不要变」。",
      "满意就点下载。",
    ],
    guide: [
      { img: "/academy/tools/gemini-1.webp", text: "打开 gemini.google.com，在下面这个框里打字。" },
      { img: "/academy/tools/gemini-2.webp", text: "想改照片：先点这个 + 号，把照片传上去。" },
      { img: "/academy/tools/gemini-3.webp", text: "点右上角「登录」，用你的 Gmail 登录，能用的功能更多。" },
    ],
    watchOut: "AI Pro 常有首月免费试用，到期会自动按月扣钱，不想续就提前取消。",
    lesson: "which-ai",
  },
  {
    slug: "deepseek",
    name: "DeepSeek",
    group: "chat",
    origin: "国内",
    oneLiner: "国产 AI，完全免费，算账、推理、分析问题很强。",
    url: "https://chat.deepseek.com",
    platforms: "网页、iPhone、安卓。",
    signup: "海外建议用邮箱或 Google 登录（手机号注册曾经只收中国 +86 号码）。网页版在澳洲能打开。",
    free: "聊天完全免费，没有会员。",
    paid: "没有给普通用户的付费会员，只有给开发者的按量付费。",
    steps: [
      "打开 chat.deepseek.com，用邮箱或 Google 登录。",
      "输入：「月租 4200 澳元，毛利率 60%，每月营业额多少才能保本？一步步算给我看」。",
      "打开「深度思考」，按发送。",
      "看它的计算过程，对不上的地方追问。",
    ],
    guide: [
      { img: "/academy/tools/deepseek-1.webp", text: "打开 chat.deepseek.com，在澳洲最简单的是点「使用 Google 账号登录」。" },
      { img: "/academy/tools/deepseek-2.webp", text: "或者点「立即注册」，用邮箱注册。" },
      { img: "/academy/tools/deepseek-3.webp", text: "登录后，在这个框里打字。" },
      { img: "/academy/tools/deepseek-4.webp", text: "算账、分析问题时，先点亮「深度思考」，它会想得更仔细。" },
      { img: "/academy/tools/deepseek-5.webp", text: "发送后，它会一步一步算给你看。看不懂就接着问。" },
    ],
    watchOut: "认准官网和官方 App，网上有很多仿冒的 DeepSeek 网站和安装包。客户的隐私资料别往里贴。",
  },
  {
    slug: "doubao",
    name: "豆包 / Dola",
    group: "chat",
    origin: "国内",
    oneLiner: "字节跳动的 AI，国内最好上手；电脑版的「工作任务」能替你干活。",
    url: "https://www.doubao.com",
    platforms: "网页、iPhone、安卓、Mac、Windows。豆包 App 只在中国区 App Store 上架。",
    signup: "在澳洲打开豆包网页版会被拦（提示「受区域限制」）。国内版用手机号验证码或抖音账号登录，基本需要中国 +86 手机号。在澳洲没有中国号码的，可以用海外版 Dola（用 Google、Apple 登录），但它和国内豆包不是同一个产品。",
    free: "日常聊天免费。",
    paid: "有会员档，人民币计价，以 App 里显示的为准。",
    steps: [
      "下载豆包，用手机号登录。",
      "按住说话：「帮我写一条小红书，推荐我店里的新品奶茶，带几个话题标签」。",
      "松开，等它写好，点复制。",
      "想让它干活：下载豆包电脑版，找到「工作任务」，把要处理的文件交给它。",
    ],
    guide: [
      { img: "/academy/tools/doubao-1.webp", text: "在澳洲打开豆包网页，会看到「受区域限制」。点「使用 Dola」去海外版。" },
    ],
    watchOut: "没有中国手机号的话，注册这一步就会卡住，先确认手上有没有 +86 号码。",
    lesson: "agent",
  },
  {
    slug: "kimi",
    name: "Kimi",
    group: "chat",
    origin: "国内",
    oneLiner: "擅长读长文件、一次读很多份资料，再总结给你。",
    url: "https://www.kimi.com",
    platforms: "网页、iPhone、安卓。",
    signup: "国内版一般用手机号；海外打开 kimi.com 也能注册使用。",
    free: "有免费版。",
    paid: "会员分好几档，人民币价格从每月几十元到上千元不等；海外版用美元计价，以官网为准。",
    steps: [
      "打开 kimi.com，登录。",
      "上传一份很长的 PDF，或者粘贴一篇长文章。",
      "输入：「总结成 5 条要点，每条一句话」。",
      "再问：「第 3 条在原文哪里？」核对一下。",
    ],
    guide: [
      { img: "/academy/tools/kimi-1.webp", text: "打开 kimi.com，在这个框里打字，或者把长文件拖进来。" },
    ],
    watchOut: "官方写明会员开通后不退款。档位名字刚换过，网上的旧教程可能对不上。",
  },
  {
    slug: "codex",
    name: "Codex",
    group: "work",
    origin: "海外",
    oneLiner: "ChatGPT 家的「干活」App：能直接打开、修改你电脑里的文件，把一件事做完。",
    url: "https://chatgpt.com/codex",
    platforms: "电脑版 App：Mac 和 Windows。也能在 ChatGPT 网页里用云端版。",
    signup: "直接用你的 ChatGPT 账号登录，不用另外注册。",
    free: "ChatGPT 免费版和 Go 有很少的 Codex 额度，官方没公布具体多少。",
    paid: "ChatGPT Plus（约 20 美元/月）起包含，Pro 额度更多。额度和 ChatGPT 共用。",
    steps: [
      "打开 chatgpt.com/codex，下载电脑版 App，用 ChatGPT 账号登录。",
      "先新建一个空文件夹，或者复制一份资料出来，选它作为工作文件夹。",
      "输入：「把这个文件夹里的客户反馈整理成一页总结」，或者「帮我做一个显示营业时间的单页网站」。",
      "它改文件前会给你看，看完再点确认。",
    ],
    guide: [
      { img: "/academy/tools/codex-1.webp", text: "在电脑上打开 chatgpt.com/codex，点这个按钮下载电脑版（Windows 电脑会显示 Windows 版）。" },
    ],
    watchOut: "它会真的改你电脑里的文件。第一次一定用空文件夹或复制出来的资料练手。想给它装技能，看学院里「动手装一个技能：AI 钥匙」那一课。",
    lesson: "codex-vs-chatgpt",
  },
  {
    slug: "obsidian",
    name: "Obsidian",
    group: "notes",
    origin: "海外",
    oneLiner: "免费的记笔记软件，用来搭你自己的 AI 知识库。",
    url: "https://obsidian.md",
    platforms: "Mac、Windows、Linux、iPhone、安卓。",
    signup: "不用注册，下载就能用。",
    free: "个人使用免费，自带中文。",
    paid: "官方同步服务另收费；2 人以上的公司用于工作，官方建议买商业授权。",
    steps: [
      "打开 obsidian.md，点下载，安装。",
      "点「新建仓库」，起名「我的知识库」，点创建。",
      "按 Ctrl + N（苹果是 ⌘ + N）写第一篇笔记。",
      "详细步骤看第 3 课，或者下载手机版 PDF 图解。",
    ],
    guide: [
      { img: "/academy/tools/obsidian-1.webp", text: "在电脑上打开 obsidian.md，点紫色按钮下载。它会自动认出你是苹果还是 Windows。" },
    ],
    watchOut: "只从 obsidian.md 下载。它本来就免费，网上的「破解版」「中文版」都别装。",
    lesson: "obsidian",
  },
  {
    slug: "notebooklm",
    name: "Gemini Notebook（原 NotebookLM）",
    group: "notes",
    origin: "海外",
    oneLiner: "把你的资料丢进去，它只根据这些资料回答，还能变成一段双人播客。",
    url: "https://notebook.google",
    platforms: "网页、iPhone、安卓。",
    signup: "用 Google 账号登录，澳洲直接能用。",
    free: "免费版最多 100 个笔记本，每个可以放 50 份资料。",
    paid: "随谷歌 AI 会员附带，额度更多。",
    steps: [
      "打开 notebook.google，用 Gmail 登录，点「新建笔记本」。",
      "上传 3 份你的产品说明或培训资料（PDF、网页链接都行）。",
      "在右边问：「新员工最容易搞错的 3 件事是什么？」",
      "点「Audio Overview」，生成一段讲解这些资料的播客，路上听。",
    ],
    guide: [
      { img: "/academy/tools/notebooklm-1.webp", text: "打开 notebook.google，点「试用 Gemini Notebook」，用 Gmail 登录。" },
      { img: "/academy/tools/notebooklm-2.webp", text: "登录后，点「New notebook」新建一个笔记本，再把你的资料传进去。" },
    ],
    watchOut: "2026 年 7 月改了名，旧教程里的 NotebookLM 就是它，旧网址会自动跳过来。",
    lesson: "knowledge-base",
  },
  {
    slug: "feishu-minutes",
    name: "飞书妙记 / Lark 妙记",
    group: "notes",
    origin: "国内",
    oneLiner: "录音自动变文字，还能出会议纪要和待办。",
    url: "https://www.larksuite.com",
    platforms: "网页、iPhone、安卓、Mac、Windows。国内版叫飞书（feishu.cn），国际版叫 Lark。",
    signup: "在澳洲用国际版 Lark，邮箱或手机号注册，不需要中国号码。",
    free: "Lark 免费档能用聊天和文档，但官方帮助中心写明：免费档和 Basic 档不能用妙记的语音转文字。",
    paid: "妙记要 Pro 档（约 12 美元/人/月，按年付）或另买附加功能，以官网为准。",
    steps: [
      "下载 Lark，注册登录。",
      "找到「妙记」（Minutes），上传一段会议录音，或者开会时直接录。",
      "等它出文字稿和摘要。",
      "让它列出「谁、在什么时候前、要做什么」。",
    ],
    guide: [
      { img: "/academy/tools/feishu-minutes-1.webp", text: "打开 larksuite.com，点「Try for free」，注册国际版 Lark。" },
    ],
    watchOut: "免费档很可能用不了转写。付钱前先用试用确认这个功能在你的账号里能用。",
  },
  {
    slug: "jimeng",
    name: "即梦 / Dreamina",
    group: "image",
    origin: "国内",
    oneLiner: "字节跳动的做图、做视频工具，中文提示很好写。海外版叫 Dreamina。",
    url: "https://dreamina.capcut.com",
    platforms: "网页和手机 App。国内版即梦在 jimeng.jianying.com。",
    signup: "在澳洲用海外版 Dreamina，可以用 CapCut、Google 等账号登录。国内版即梦要用中国手机号。",
    free: "每天送一些免费积分，能出图，也能试做视频。",
    paid: "Dreamina Basic 约 15 美元/月，Standard 约 36 美元/月（官方美国参考价）；国内即梦只卖年费会员。",
    steps: [
      "打开 dreamina.capcut.com，登录。",
      "选「AI Image」（做图）。",
      "输入：「一杯拿铁放在悉尼海边的木桌上，清晨阳光，暖色调」。",
      "生成后挑一张，点下载。",
    ],
    guide: [
      { img: "/academy/tools/jimeng-1.webp", text: "打开 dreamina.capcut.com，点「Continue with Google」，用 Gmail 登录。" },
      { img: "/academy/tools/jimeng-2.webp", text: "没有 Gmail？点「Continue with email」，用邮箱注册。" },
      { img: "/academy/tools/jimeng-3.webp", text: "登录后，在下面这个框里写你想要的画面，中文就行。" },
      { img: "/academy/tools/jimeng-4.webp", text: "写好后点这个箭头生成。每生成一次会扣一些积分。" },
    ],
    watchOut: "不同来源的积分过期规则不一样；而且付了费也不等于能商用，拿去做广告前先看条款。",
    lesson: "which-ai",
  },
  {
    slug: "midjourney",
    name: "Midjourney",
    group: "image",
    origin: "海外",
    oneLiner: "出图最有艺术感、最好看的工具，适合做氛围图和封面。",
    url: "https://www.midjourney.com",
    platforms: "主要在网页上用。",
    signup: "用 Google 或 Discord 账号登录，澳洲能用。",
    free: "没有免费试用。",
    paid: "Basic 约 10 美元/月，Standard 约 30 美元/月，按年付打八折。",
    steps: [
      "打开 midjourney.com，登录并选一个会员档。",
      "点「Create」。",
      "用英文描述画面，比如「a cozy cafe in Sydney, watercolor」。",
      "一次出 4 张，挑一张放大，下载。",
    ],
    guide: [
      { img: "/academy/tools/midjourney-1.webp", text: "打开 midjourney.com，点「Sign up」注册。它没有免费版，注册后要先选会员。" },
      { img: "/academy/tools/midjourney-2.webp", text: "登录并开通会员后，在「Imagine」框里用英文写你想要的画面。" },
      { img: "/academy/tools/midjourney-3.webp", text: "写好后点这个按钮，一次出 4 张图。" },
    ],
    watchOut: "便宜的档位做出来的图默认是公开的，别人能看到。不想公开要买更高的档。",
    lesson: "which-ai",
  },
  {
    slug: "kling",
    name: "可灵 Kling",
    group: "video",
    origin: "国内",
    oneLiner: "快手的 AI 视频：一句话或一张图，变成一段视频。",
    url: "https://kling.ai",
    platforms: "网页、iPhone、安卓。",
    signup: "国际版用邮箱或 Google 注册，澳洲能用。",
    free: "每天送一些积分（当天用完就没了），免费做的视频带水印。",
    paid: "Standard 首月约 7 美元、之后约 10 美元/月起；更高档更贵。以官网为准。",
    steps: [
      "打开 kling.ai，用邮箱或 Google 注册。",
      "选「Image to Video」（图片变视频）。",
      "上传一张产品照片，输入：「镜头缓慢推近，背景有柔和光斑」。",
      "生成，满意再下载。",
    ],
    guide: [
      { img: "/academy/tools/kling-1.webp", text: "打开 kling.ai，点「Create」开始做视频。" },
      { img: "/academy/tools/kling-2.webp", text: "第一次用，先点右上角登录。登录后每天送积分。" },
    ],
    watchOut: "首月优惠只有一次，之后按原价自动续费。积分用得很快，一条高清视频可能就要几百积分。",
    lesson: "which-ai",
  },
  {
    slug: "capcut",
    name: "剪映 / CapCut",
    group: "video",
    origin: "国内",
    oneLiner: "最常用的剪视频 App：剪辑、自动字幕、配乐、模板。海外版叫 CapCut。",
    url: "https://www.capcut.com",
    platforms: "电脑版、网页版、手机、平板。剪映是国内版，CapCut 是国际版。",
    signup: "在澳洲用 CapCut，邮箱、Google、TikTok、Apple 等都能登录。",
    free: "基础剪辑、自动字幕、免费模板都能用。",
    paid: "澳洲价：Pro 约 A$37.99/月（按年 A$299.99），有 7 天试用。",
    steps: [
      "下载 CapCut，登录。",
      "新建项目，导入你手机里拍的视频。",
      "点「自动字幕」，等它识别完，改一改错字。",
      "点导出，保存到手机。",
    ],
    guide: [
      { img: "/academy/tools/capcut-1.webp", text: "手机上打开 capcut.com，点右上角「登录」。用手机的话，也可以直接在 App Store 下载 CapCut。" },
      { img: "/academy/tools/capcut-2.webp", text: "在电脑上打开 CapCut 官网，点「Download for free」，下载电脑版。" },
    ],
    watchOut: "很多好看的模板和特效是付费的，导出时才弹出要钱。导出前看一眼有没有用到带 Pro 标记的东西。",
    lesson: "which-ai",
  },
  {
    slug: "chatcut",
    name: "ChatCut",
    group: "video",
    origin: "海外",
    oneLiner: "用聊天的方式剪视频：说一句「去掉停顿、加字幕」，它就剪好。",
    url: "https://chatcut.io",
    platforms: "网页版、电脑版（Mac、Windows、Linux），也能装进 ChatGPT、Codex、Claude Code 里用。",
    signup: "免费注册，不用绑信用卡。",
    free: "完整的剪辑器免费用，本地导出 1080p 不限次数，注册送一些 AI 积分。",
    paid: "付费档 25 美元/月起（每月 100 积分），按年付更便宜；AI 生成按积分扣。用电脑版接上你自己的 Codex 或 Claude 来剪，AI 动脑子花的是它们的额度，不扣 ChatCut 积分。",
    steps: [
      "打开 chatcut.io，注册登录（网页版就行）。",
      "上传一段你对着手机讲话的视频。",
      "在聊天框输入：「去掉停顿和口误，加中文字幕」。",
      "看一遍，满意就导出。",
    ],
    guide: [
      { img: "/academy/tools/chatcut-1.webp", text: "打开 app.chatcut.io，在这个框里说你想怎么剪。" },
      { img: "/academy/tools/chatcut-2.webp", text: "点这个 + 号，把你拍好的视频传上去。" },
      { img: "/academy/tools/chatcut-3.webp", text: "第一次用，点右上角「登录」注册，不用绑信用卡。" },
    ],
    watchOut: "剪辑和本地导出不花积分，但 AI 生成和转写会扣积分，先看清楚还剩多少。已经有 ChatGPT 或 Claude 会员，看学院里「ChatCut 电脑版 + 你的 Codex / Claude」那一课。",
    lesson: "chatcut-desktop",
  },
  {
    slug: "elevenlabs",
    name: "ElevenLabs",
    group: "audio",
    origin: "海外",
    oneLiner: "文字变成很自然的配音，也能克隆你自己的声音。",
    url: "https://elevenlabs.io",
    platforms: "网页、iPhone、安卓。",
    signup: "用邮箱或 Google 注册，澳洲能用。",
    free: "每月送 1 万积分，能做配音、语音转文字、音效。",
    paid: "Starter 约 6 美元/月，Creator 约 22 美元/月（首月都有优惠）。",
    steps: [
      "打开 elevenlabs.io，注册。",
      "选「Text to Speech」（文字转语音）。",
      "粘贴一段你的店铺介绍，挑一个声音。",
      "点生成，下载 MP3。",
    ],
    guide: [
      { img: "/academy/tools/elevenlabs-1.webp", text: "打开 elevenlabs.io，点「文本转语音」，先听听效果。" },
      { img: "/academy/tools/elevenlabs-2.webp", text: "点右上角「注册」，用邮箱或 Google 账号。" },
      { img: "/academy/tools/elevenlabs-3.webp", text: "登录后，在这里粘贴你要变成声音的文字。" },
      { img: "/academy/tools/elevenlabs-4.webp", text: "点「Generate speech」生成，生成后就能播放和下载。" },
    ],
    watchOut: "免费版做的声音不能商用，发布时还要注明来自 elevenlabs.io。拿去做广告就要付费。",
    lesson: "which-ai",
  },
  {
    slug: "suno",
    name: "Suno",
    group: "audio",
    origin: "海外",
    oneLiner: "一句话写一首完整的歌，带人声和伴奏。",
    url: "https://suno.com",
    platforms: "网页、iPhone、安卓。",
    signup: "用 Google、Apple 等账号登录，澳洲能用。",
    free: "每天送一些积分，但免费做的歌不能商用，下载次数也很有限。",
    paid: "Pro 约 10 美元/月（按年付约 8 美元/月），每月最多下载 20 首；Premier 约 30 美元/月。",
    steps: [
      "打开 suno.com，登录。",
      "点「Create」。",
      "输入：「轻快的咖啡店背景音乐，没有人声」。",
      "生成后试听，喜欢的再下载。",
    ],
    guide: [
      { img: "/academy/tools/suno-1.webp", text: "打开 suno.com，点右上角「登录」，用 Google 或 Apple 账号。" },
      { img: "/academy/tools/suno-2.webp", text: "登录后，在「Song Description」框里写你想要什么样的歌。" },
      { img: "/academy/tools/suno-3.webp", text: "写好后点「Create」生成，等一会儿就能试听。" },
    ],
    watchOut: "从 2026 年 9 月起，付费会员每月也有下载上限。要商用，以付费期间生成和下载的为准。",
    lesson: "which-ai",
  },
];

export function tool(slug: string): Tool | undefined {
  return ACADEMY_TOOLS.find((item) => item.slug === slug);
}
