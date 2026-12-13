/**
 * 疯四AI学院 · 用好 AI (2026-12-13): ten things AI hobbyists take for granted
 * and a traditional-business owner, a beginner or someone over fifty usually
 * does not know — how to ask, talking instead of typing, why it forgets, what
 * not to send it, scams, web search, "deep thinking", being found by AI search,
 * API keys, and automation versus agents.
 *
 * Same lesson shape and page as the AI basics (academy.ts). Screenshots are
 * real, taken logged out or with account details covered, and only point at
 * settings — none of them were changed.
 */

import type { Lesson } from "./academy.ts";

const G = "/academy/guide";

export const USE_LESSONS: Lesson[] = [
  {
    slug: "prompts",
    short: "怎么跟 AI 说话",
    title: "怎么跟 AI 说话：像给新员工派活一样",
    description: "提示词怎么写：说清楚你是谁、要做什么、给谁看、要什么格式。附一个直接套用的模板和三个让 AI 答得更好的小技巧。",
    oneLiner: "AI 答得不好，多半是你说得太短。像给新员工派活一样把话说清楚。",
    coverAlt: "咖啡馆里老板把一个分好栏的文件夹交给新员工，旁边丢着一张揉皱的便利贴",
    body: [
      "你跟 AI 说的话，叫**提示词**。不用学什么技巧，记住一句话就行：**把它当成一个聪明、但第一天上班的新员工。**",
      {
        compare: {
          left: { tag: "说得太短", text: "「帮我写个广告。」它只能瞎猜：给谁看？卖什么？多长？" },
          right: { tag: "像派活一样", text: "「我在悉尼开奶茶店，周末要做买一送一。帮我写 3 条朋友圈文案，给附近上班的年轻人看，每条 50 字以内，语气轻松。」", good: true },
        },
      },
      "## 说清楚这四件事",
      {
        cards: [
          { title: "① 你是谁、什么背景", text: "「我在悉尼开装修公司，做了十年」" },
          { title: "② 要它做什么", text: "「帮我回复这条客户差评」" },
          { title: "③ 给谁看、有什么要求", text: "「客户是华人老太太，语气要客气，不承诺退款」" },
          { title: "④ 要什么格式", text: "「写 3 个版本，每个不超过 100 字」" },
        ],
      },
      "## 直接套用的模板",
      { tip: "我是 ______（身份），想请你 ______（做什么）。背景是 ______。要求：______。请用 ______（格式）给我。" , tone: "ok" },
      "## 三个小技巧",
      {
        cards: [
          { title: "不满意就接着说", text: "不用重新开始。直接说「再短一点」「语气热情一点」「第二条改一下」。" },
          { title: "让它先问你", text: "在最后加一句：「开始之前，有什么不清楚的先问我。」它会把缺的信息问出来。" },
          { title: "给它一个例子", text: "贴一段你以前写得好的，说「照这个风格写」。比形容一百句都管用。" },
        ],
      },
      { tip: "说得再清楚，它也会出错。数字、日期、价格，发出去之前自己再看一眼。", tone: "warn" },
    ],
    recap: ["把 AI 当第一天上班的新员工。", "说清楚四件事：你是谁、做什么、给谁看、什么格式。", "不满意就接着说，不用重来。"],
  },
  {
    slug: "voice-and-photo",
    short: "不会打字就说话",
    title: "不会打字也能用 AI：说话、拍照就行",
    description: "不会打字怎么用 AI：用语音输入、语音对话，或者拍照直接问。附 ChatGPT 上三个按钮的位置截图。",
    oneLiner: "打字慢没关系。按住说话，或者拍张照片问它。",
    coverAlt: "一位五十多岁的女士对着手机说话，同时给纸质菜单拍照，手机上飘出声波",
    body: [
      "很多人觉得用 AI 要会打字。其实**说话和拍照**就够了，而且往往比打字说得更清楚。",
      "## 在 ChatGPT 里找这三个按钮",
      {
        shots: [
          { img: `${G}/voice-and-photo-1.webp`, text: "点这个话筒，说话，它帮你变成文字。说完检查一下再发送。" },
          { img: `${G}/voice-and-photo-2.webp`, text: "点这个蓝色按钮，直接跟它对话，像打电话一样一问一答。" },
          { img: `${G}/voice-and-photo-3.webp`, text: "点 + 号，拍照或者选一张手机里的照片，再问它问题。" },
        ],
      },
      "豆包、DeepSeek、Gemini、Claude 也都有话筒和 + 号，位置差不多。",
      { tip: "更省事的办法：手机键盘上本来就有一个**话筒**。在任何 App 里（包括微信）点它就能说话变文字。", tone: "ok" },
      "## 拍照可以问什么",
      {
        cards: [
          { title: "合同、通知、账单", text: "「这份合同里有哪些对我不利的地方？用大白话说。」" },
          { title: "英文菜单、说明书", text: "「翻译成中文，告诉我这道菜里有什么。」" },
          { title: "电脑报错、手机提示", text: "「这个提示是什么意思？我下一步该点哪里？」" },
          { title: "店面、产品照片", text: "「帮我看看这张照片拿来做广告，哪里可以改进？」" },
        ],
      },
      { tip: "拍之前想一下：照片里有没有身份证号、银行卡号、客户隐私。有就先遮住。见「什么能发给 AI」那一课。", tone: "warn" },
    ],
    recap: ["话筒：说话变文字；蓝色按钮：直接对话。", "+ 号：拍照或选照片再问。", "手机键盘上的话筒，在微信里也能用。"],
  },
  {
    slug: "memory",
    short: "它为什么会忘事",
    title: "AI 为什么会忘事、越聊越糊涂？",
    description: "AI 一次对话能记住的内容有上限，聊太久会忘、会乱。什么时候该新开一个对话，长期要求写在哪里让它每次都记得。",
    oneLiner: "一个对话像一块白板，写满了就记不清。换件事，就新开一个对话。",
    coverAlt: "咖啡桌上一个机器人助手面前的对话纸卷长到拖在地上，它一脸困惑，旁边放着一本全新的空白本子",
    body: [
      "很多人发现：刚开始 AI 答得挺好，聊着聊着就开始**前后矛盾、忘了你说过的要求**。这不是它变笨了。",
      "## 为什么会这样",
      "AI 一次对话能「看到」的内容是有上限的，像一块**白板**。聊得越久，写得越满，前面的东西它就记不清了。几件不相干的事混在一个对话里，它也容易搞混。",
      "## 三个办法",
      {
        cards: [
          { title: "① 换件事，就新开一个对话", text: "写完朋友圈，要改合同了？新开一个。一个对话只做一件事。" },
          { title: "② 长期要求，写进「指令」", text: "「我在悉尼开奶茶店」「回复要简短」这种每次都要说的，写在设置里，它每个新对话都会记得。" },
          { title: "③ 聊太久了，让它先总结", text: "说「把我们刚才定下来的要点总结一下」，复制总结，到新对话里贴进去接着聊。" },
        ],
      },
      {
        shots: [
          { img: `${G}/memory-2.webp`, text: "ChatGPT：点左上角三条杠打开边栏，再点「聊天」，就是新开一个对话。" },
          { img: `${G}/memory-1.webp`, text: "Claude：设置 →「您的 Claude」→「指令」。在这里写下你每次都要它记住的要求。" },
        ],
      },
      "ChatGPT 里同样的地方叫「个性化」里的「自定义说明」；很多 AI 还有「记忆」功能，会自己记住你说过的事。记住了什么，都能在设置里查看和删除。",
      { tip: "要长期反复用的资料，比如你的价目表、公司介绍，放进「项目」里，或者用第 2、3 课讲的知识库。", tone: "ok" },
    ],
    recap: ["一个对话像一块白板，写满了就记不清。", "换件事就新开一个对话。", "每次都要说的要求，写进设置里的「指令」。"],
  },
  {
    slug: "privacy",
    short: "什么能发给 AI",
    title: "什么能发给 AI，什么不能？",
    description: "用 AI 的隐私常识：哪些资料可以放心发，哪些要先处理，哪些绝对不要发；怎么关掉「用我的对话训练模型」。",
    oneLiner: "发给 AI 的东西，就当是发给了一家公司。不该给外人看的，就别发。",
    coverAlt: "咖啡桌上一部手机和一叠文件，一部分文件锁在带小锁的盒子里，一个人在挑哪些能拿出来",
    body: [
      "你发给 AI 的每一句话、每个文件，都会传到 AI 公司的服务器上处理。所以先想一下：**这东西能给外人看吗？**",
      {
        table: {
          head: ["放心发", "先处理再发", "绝对不要发"],
          rows: [
            ["公开的资料、你自己写的文案", "客户名字、电话 → 换成「客户A」", "密码、验证码"],
            ["产品介绍、价目表", "合同 → 遮住身份证号、账号", "银行卡号、身份证号、护照号"],
            ["网上的文章、新闻", "员工资料 → 只留要用的那部分", "别人发给你、没同意你外传的聊天记录"],
          ],
        },
      },
      "## 关掉「用我的对话训练模型」",
      "很多 AI 默认可能会用你的对话来改进它的模型。不想这样，可以在设置里关掉：",
      {
        shots: [
          { img: `${G}/privacy-1.webp`, text: "Claude：设置 →「隐私」→「帮助改进我们的 AI 模型」，把开关关掉。" },
        ],
      },
      "ChatGPT 在「设置 → 数据控制」里，有一项「为所有人改进模型」，同样可以关掉。",
      "## 公司里用，还要知道",
      {
        cards: [
          { title: "个人账号 vs 公司账号", text: "ChatGPT、Claude 的企业版（Business、Team、Enterprise），默认不拿你的数据训练模型。公司资料多的，用公司账号。" },
          { title: "国内的 AI", text: "豆包、DeepSeek、Kimi 这些，数据存在中国的服务器上。客户隐私、公司机密，更要小心。" },
          { title: "聊完可以删", text: "不想留的对话，可以在聊天记录里删掉。" },
        ],
      },
    ],
    recap: ["发给 AI，就当发给了一家公司。", "客户名字换成「客户A」，证件号先遮住；密码和验证码绝对不发。", "不想被拿去训练，就在设置里关掉那个开关。"],
  },
  {
    slug: "scams",
    short: "防骗",
    title: "用 AI 防骗：假 App、假官网、代充会员",
    description: "AI 相关的常见骗局：仿冒 App 和网站、低价代充会员、共享账号、卖便宜 API 的中转站、冒充续费的钓鱼邮件，以及怎么分辨官方 App。",
    oneLiner: "只认官网和官方 App。谁让你转账、要验证码，一律停下。",
    coverAlt: "一个人拿着放大镜比较桌上两部几乎一样的手机，一部旁边是红色警告符号，一部是绿色对勾",
    body: [
      "AI 火了，骗子也跟着来了。最常见的有这五种：",
      {
        cards: [
          { title: "① 假 App、假网站", text: "名字、图标做得几乎一样。下载了要你充值，或者偷你的账号。" },
          { title: "② 低价「代充会员」", text: "「ChatGPT 会员 30 块一个月」。轻则用几天就被封，重则拿了钱就消失。" },
          { title: "③ 共享账号", text: "几个人合用一个账号。你的聊天记录别人全能看到。" },
          { title: "④ 卖「便宜 API」的中转站", text: "说比官方便宜很多。你的资料要先经过它的服务器，跑路了钱也没了。" },
          { title: "⑤ 假的续费、封号邮件", text: "「你的账号即将被停用，点这里续费」。点进去就是钓鱼网站。" },
        ],
      },
      "## 怎么认官方 App",
      "在 App Store 里，看「开发者」那一栏是不是这家公司本身：",
      {
        shots: [
          { img: `${G}/scams-1.webp`, text: "ChatGPT 的开发者是 OpenAI。不是这个名字的「ChatGPT」，就不要装。" },
        ],
      },
      {
        table: {
          head: ["产品", "只认这个网址"],
          rows: [
            ["ChatGPT", "chatgpt.com"],
            ["Claude", "claude.ai"],
            ["Gemini", "gemini.google.com"],
            ["DeepSeek", "chat.deepseek.com"],
            ["Kimi", "kimi.com"],
            ["豆包", "doubao.com"],
          ],
        },
      },
      { tip: "记住一条：**任何人让你转账、要你的验证码、要你「先付一点手续费」，一律停下。**先问身边懂行的人。", tone: "warn" },
      "每个工具的官方网址，[工具手册](/academy/tools)里都写着。",
    ],
    recap: ["只认官网和官方 App，看清开发者名字。", "低价代充、共享账号、便宜中转站，都别碰。", "要转账、要验证码的，一律停下。"],
  },
  {
    slug: "web-search",
    short: "它知道最近的事吗",
    title: "AI 知道最近发生的事吗？什么时候要开「联网搜索」",
    description: "AI 的知识有截止日期，最新的价格、新闻、政策它不一定知道。什么时候要打开联网搜索，怎么看它的答案出自哪里。",
    oneLiner: "AI 的知识停在某一天。问最近的事，就让它先上网查。",
    coverAlt: "一个机器人一边翻着一本旧百科全书，一边看着一份新报纸和一个发光的地球仪",
    body: [
      "AI 是用一大堆资料「学」出来的，这些资料截到某一天就停了，这一天叫**知识截止日期**。之后发生的事，它本来是不知道的。",
      { tip: "所以你问它「今天汇率多少」「最新的政策」，它可能会拿旧的知识，一本正经地回答你。", tone: "warn" },
      "## 打开「联网搜索」",
      "现在大多数 AI 都能先上网查一查再回答。有的会自动查，有的要你点一下：",
      {
        shots: [
          { img: `${G}/web-search-1.webp`, text: "DeepSeek：点亮「智能搜索」，它就会先上网查，再回答你。" },
        ],
      },
      "## 什么时候要开",
      {
        compare: {
          left: { tag: "不用开", text: "写文案、改文章、出主意、算账、解释一个概念。" },
          right: { tag: "要开", text: "价格、汇率、新闻、政策、营业时间、某家店怎么样、最新的产品。", good: true },
        },
      },
      "## 看它的答案从哪来",
      "联网查完，答案下面通常会列出**来源网站**。重要的事，点开来源看一眼，确认是不是官方、是不是最新的。",
    ],
    recap: ["AI 的知识停在截止日期那天。", "问最近的事、问价格政策，打开联网搜索。", "重要的答案，点开来源核对。"],
  },
  {
    slug: "deep-thinking",
    short: "深度思考和深度研究",
    title: "「深度思考」和「深度研究」是什么？什么时候值得等",
    description: "深度思考是让 AI 先想清楚再回答，适合算账和复杂问题；深度研究是让 AI 自己查几十个网页写一份报告。两者分别什么时候用。",
    oneLiner: "简单问题直接问；要算账、要比较，就让它多想一会儿；要写报告，就让它去做研究。",
    coverAlt: "一个机器人坐在咖啡桌前托着下巴思考，旁边一个沙漏和几叠贴满书签的资料夹",
    body: [
      "很多 AI 里有两个按钮，名字很像，干的事不一样：",
      {
        compare: {
          left: { tag: "深度思考", text: "先在心里**一步步想清楚**，再回答你。多等十几秒到一两分钟。适合算账、做比较、复杂的问题。" },
          right: { tag: "深度研究", text: "自己**上网查几十个网页**，读完写成一份带出处的报告。要等几分钟到半小时。适合做调研。", good: true },
        },
      },
      {
        shots: [
          { img: `${G}/deep-thinking-1.webp`, text: "DeepSeek：问之前点亮「深度思考」。" },
          { img: `${G}/deep-thinking-2.webp`, text: "ChatGPT：点左上角三条杠，在边栏里找到「深度研究」。" },
        ],
      },
      "## 什么时候用哪个",
      {
        table: {
          head: ["你要做的事", "用什么"],
          rows: [
            ["写朋友圈、回邮件、翻译", "直接问"],
            ["算成本、算保本点、比较两个方案", "深度思考"],
            ["看懂一份复杂的合同、找出问题", "深度思考"],
            ["了解一个行业、比较十家竞争对手", "深度研究"],
            ["开新店前的市场调查", "深度研究"],
          ],
        },
      },
      { tip: "免费版能用的次数很少，简单问题别开，留着关键时候用。", tone: "ok" },
    ],
    recap: ["深度思考：先想清楚再答，适合算账和复杂问题。", "深度研究：自己查网页写报告，适合做调研。", "简单问题直接问，别浪费次数。"],
  },
  {
    slug: "ai-search",
    short: "客户用 AI 找商家",
    title: "客户现在也用 AI 找商家了：你的店能被 AI 推荐吗？",
    description: "越来越多人直接问 ChatGPT「悉尼哪家店好」。AI 的推荐从哪来，商家要做什么才能被 AI 找到和推荐（GEO）。",
    oneLiner: "以前客户上 Google 搜你，现在直接问 AI。AI 推荐谁，取决于网上怎么写你。",
    coverAlt: "悉尼街边一家小店，路过的人看着手机，头上飘着对话气泡，店上方有一个发光的定位标记",
    body: [
      "越来越多人不搜索了，而是直接问 AI：「Chatswood 哪家奶茶好喝？」「悉尼哪个华人装修师傅靠谱？」AI 会直接给出三五家。**不在名单里，就等于不存在。**",
      "## AI 的推荐是从哪来的",
      {
        shots: [
          { img: `${G}/ai-search-1.webp`, text: "问 ChatGPT「Chatswood 附近口碑好的奶茶店」，它先去大众点评、Reddit、攻略网站上查，再总结给你。" },
        ],
      },
      "所以：**网上关于你的公开信息越多、越清楚、评价越好，AI 越容易说出你的名字。**这件事有个名字，叫 GEO（让生成式 AI 找到你）。",
      "## 商家现在就能做的五件事",
      {
        cards: [
          { title: "① 把 Google 商家资料填完整", text: "店名、地址、营业时间、电话、照片、服务项目，一个都别空。" },
          { title: "② 官网写清楚三件事", text: "你做什么、在哪个区、跟别家有什么不一样。用大白话写，AI 才读得懂。" },
          { title: "③ 攒真实评价", text: "Google、大众点评、小红书。请满意的老客户写一句，回复每一条评价。" },
          { title: "④ 让别人写到你", text: "本地攻略、新闻、社群文章里提到你，比自己说一百遍都有用。" },
          { title: "⑤ 自己定期问一问", text: "每个月问几个 AI：「悉尼某某区哪家某某好？」看你在不在，排第几。" },
        ],
      },
      { tip: "不要花钱买假评价。平台会删，AI 也越来越会分辨，被发现了反而减分。", tone: "warn" },
    ],
    recap: ["客户开始直接问 AI，不在名单里就等于不存在。", "AI 的推荐来自网上公开的资料和评价。", "填好 Google 商家资料、写清官网、攒真实评价、每月自己问一问。"],
  },
  {
    slug: "api-key",
    short: "API 和 API Key",
    title: "API 和 API Key 是什么？那把「钥匙」为什么不能给人看",
    description: "零基础讲清 API 和 API Key：API 是程序之间点单的窗口，API Key 是连着你付费账户的钥匙。按用量收费是什么意思，钥匙怎么保管。",
    oneLiner: "API Key 是一把连着你钱包的钥匙。谁拿到了，谁就能花你的钱。",
    coverAlt: "咖啡桌上一把金色的大钥匙，旁边是一个像水电表一样的小表盘和一台笔记本电脑",
    body: [
      "前面装 AI 插件的时候，说要填一把「钥匙」。这一课讲清楚它是什么。",
      "## API：程序之间的点单窗口",
      "你在 App 里跟 AI 聊天，是**你**在跟它说话。有时候是**别的软件**要跟 AI 说话，比如 Obsidian 的插件、你的网站客服。软件之间说话的那个窗口，就叫 **API**。",
      "## 两种付费方式",
      {
        compare: {
          left: { tag: "App 会员", text: "像**健身房月卡**：每月固定交钱，在额度内随便用。" },
          right: { tag: "API", text: "像**水电费**：用多少付多少，按字数算钱。", good: true },
        },
      },
      "## API Key：连着你钱包的钥匙",
      "API Key 是一长串字母和数字，类似「sk-」开头的一串。软件拿着它去用 AI，**账单记在你名下**。",
      {
        cards: [
          { title: "不要发给别人", text: "不发微信群，不截图，不贴在网上或者公开的文件里。" },
          { title: "给每个用途单独一把", text: "插件一把、网站一把。哪把出问题，只删哪把。" },
          { title: "设一个每月上限", text: "在 AI 公司的后台设好每月最多花多少钱，超了就停。" },
          { title: "丢了马上删", text: "怀疑泄露了，立刻去后台把这把钥匙删掉，重新建一把。" },
        ],
      },
      { tip: "不会弄也没关系，请懂行的朋友帮你配一次。但钥匙要保存在你自己手上，账户也要是你自己的。", tone: "ok" },
    ],
    recap: ["API 是软件跟 AI 说话的窗口，按用量收费。", "API Key 连着你的钱包，谁拿到谁能花。", "不外传、分开用、设上限、丢了就删。"],
  },
  {
    slug: "automation",
    short: "自动化和智能体",
    title: "自动化和智能体有什么区别？哪些活交给谁",
    description: "自动化是按固定规则重复做同一件事，智能体是能自己判断、处理不一样的情况。两者怎么分工，怎么组合起来给小生意省时间。",
    oneLiner: "规则固定的活交给自动化，要看情况判断的活交给智能体，最后拍板的是你。",
    coverAlt: "左边一条小传送带自动送着一模一样的信封，右边一个机器人坐在桌前思考，挑选不同的文件",
    body: [
      {
        compare: {
          left: { tag: "自动化", text: "**按固定规则，每次都一样。**「有人填了表，就自动发一封欢迎邮件。」不会思考，但不会出错、不会累。" },
          right: { tag: "智能体", text: "**会看情况判断。**「看看这封客户邮件是要退款、要报价还是投诉，分别写回复草稿。」能处理不一样的情况，但偶尔会错。", good: true },
        },
      },
      "## 哪些活交给谁",
      {
        table: {
          head: ["活", "交给"],
          rows: [
            ["每天早上把订单汇总发到群里", "自动化"],
            ["新客户填表后发欢迎邮件", "自动化"],
            ["每周一提醒员工交周报", "自动化"],
            ["给每条客户留言写回复草稿", "智能体"],
            ["从一堆发票里找出有问题的", "智能体"],
            ["根据客户情况写报价方案", "智能体"],
          ],
        },
      },
      "## 两个合起来用",
      {
        flow: [
          { title: "客户在网站留言", text: "自动化：收到留言，存进表格" },
          { title: "AI 读留言", text: "智能体：判断是什么需求，写一份回复草稿" },
          { title: "发给你确认", text: "自动化：把草稿推到你手机上" },
          { title: "你点「发送」", text: "最后拍板的永远是你" },
        ],
      },
      "## 常见的自动化工具",
      "Zapier、Make、n8n，还有飞书 / Lark 自带的自动化。不会配的话，可以让 Codex 这类会干活的 AI 帮你一步步配。",
      { tip: "先从一件**每周都做、每次都一样**的小事开始自动化。省下来的时间，再去琢磨智能体。", tone: "ok" },
    ],
    recap: ["自动化：规则固定、每次一样。", "智能体：要看情况判断。", "两个合起来用，最后拍板的是你。"],
  },
  {
    slug: "aikey-install",
    short: "动手：装上 AI 钥匙技能",
    title: "动手装一个技能：AI 钥匙（aikey）安装和使用，Windows 和 Mac 都有",
    description: "一步一步安装 AI 钥匙（aikey）技能：让 Codex 自己装、一行命令装、没有 npx 或不能联网时手动装、豆包和 WorkBuddy 怎么装，Windows 和 Mac 分开写，附常见报错怎么办。",
    oneLiner: "先让 AI 自己装；装不了就一行命令；还不行就手动把文件夹放进去。三条路总有一条走得通。",
    coverAlt: "咖啡桌上一串形状各异的黄铜钥匙，其中一把发着光，旁边是笔记本电脑和一张打勾清单",
    body: [
      "第 5 课讲了技能是什么。这一课动手装一套：**AI 钥匙（英文 AI KEY，命令是 aikey）**。它是 29 个中文技能，管「今天拍什么」「这稿子能不能发」「这个月钱去哪了」这类事。免费，开源在 GitHub 上。",
      { tip: "技能只能装在**会干活的 AI** 里：Codex、Claude Code、豆包电脑版的「工作任务」、WorkBuddy。普通聊天窗口装不了。", tone: "warn" },
      "## 先看你用的是哪个",
      {
        table: {
          head: ["你用的是", "走哪条路"],
          rows: [
            ["Codex（推荐，在澳洲直接能用）", "方法一 → 不行就方法二 → 再不行方法三"],
            ["Claude Code、Cursor", "方法二；不行就方法三"],
            ["豆包电脑版、WorkBuddy", "方法四"],
          ],
        },
      },
      "## 方法一：让 Codex 自己装（最省事）",
      "打开 Codex 电脑版（没有的话先看[ Codex 那一页](/academy/tools/codex)），选一个文件夹，把下面整段复制进去，回车：",
      "```\n请帮我安装「AI 钥匙（AI KEY）」这套技能，来源是 GitHub 仓库 iamzifei/aikey。\n执行：npx skills add iamzifei/aikey -g --all\n装完告诉我装了多少个、装在哪个文件夹。\n```",
      "它会自己跑命令。中间问你「是否允许」，点**允许**。",
      {
        cards: [
          { title: "它说「网络被禁止」「无法访问 GitHub」", text: "Codex 默认可能不让命令联网。它问你要不要放开网络时选「允许」；还是不行，就走方法三，手动装。" },
          { title: "它说「找不到 npx」「npx 不是命令」", text: "说明你的电脑没装 Node.js。看方法二里「先装 Node.js」，装好再让它重试；或者直接走方法三。" },
        ],
      },
      "## 方法二：自己在「终端」里敲一行命令",
      "### 第 1 步：打开终端",
      {
        table: {
          head: ["电脑", "怎么打开"],
          rows: [
            ["Mac", "按 ⌘ + 空格，输入「终端」，回车"],
            ["Windows", "点开始菜单，输入「PowerShell」，点「Windows PowerShell」"],
          ],
        },
      },
      "### 第 2 步：看看有没有 Node.js",
      "在终端里输入这句，回车：",
      "```\nnode -v\n```",
      "出现 v22、v24 这样的版本号，就是有了，直接跳到第 3 步。出现「找不到命令」「不是内部或外部命令」，就是没有，先装：",
      {
        shots: [
          { img: `${G}/aikey-node-1.webp`, text: "打开 nodejs.org，点绿色的「获取 Node.js」，下载 LTS（长期支持）版，双击安装，一路「下一步」。" },
        ],
      },
      { tip: "装完 Node.js 后，**一定要把终端关掉、重新打开**，再输 node -v 确认。不重开，它还是找不到。", tone: "warn" },
      "### 第 3 步：复制这一行，回车",
      "```\nnpx skills add iamzifei/aikey -g --all\n```",
      "第一次会问「是否安装 skills」，输入 y 回车。看到 **Done** 就装好了。",
      {
        cards: [
          { title: "Windows 报错「禁止运行脚本」", text: "PowerShell 的安全设置挡住了。不用改设置，把命令里的 npx 换成 npx.cmd，用下面这一行再跑一次。" },
          { title: "卡住很久不动 / 报网络错误", text: "多半是连不上 GitHub。换个网络（比如手机热点）再试；还不行就走方法三。" },
        ],
      },
      "Windows 用这一行：",
      "```\nnpx.cmd skills add iamzifei/aikey -g --all\n```",
      "## 方法三：不能联网、没有 npx，手动放文件夹",
      "AI 不能联网、电脑装不了 Node.js，都可以用这个办法。就三件事：**下载、解压、放进技能文件夹**。",
      "### 第 1 步：用浏览器下载",
      {
        shots: [
          { img: `${G}/aikey-install-1.webp`, text: "电脑浏览器打开 github.com/iamzifei/aikey，点绿色的「Code」。" },
          { img: `${G}/aikey-install-2.webp`, text: "点最下面的「Download ZIP」，下载一个压缩包。" },
        ],
      },
      "### 第 2 步：解压",
      "Mac 双击压缩包；Windows 右键压缩包 →「全部解压缩」。打开解压出来的 aikey-main 文件夹，里面有一个 **skills** 文件夹，里面是 aikey、aikey-topic 这样一排文件夹。",
      "### 第 3 步：放进技能文件夹",
      "技能文件夹的名字以「.」开头，平时是隐藏的。用下面的办法打开它（没有就会自动建好）：",
      "**Mac**：打开终端（⌘ + 空格，输入「终端」），整段复制进去，回车：",
      "```\nmkdir -p ~/.agents/skills\nopen ~/.agents/skills\n```",
      "**Windows**：打开 PowerShell（开始菜单输入「PowerShell」），整段复制进去，回车：",
      "```\nmkdir $HOME\\.agents\\skills -Force\nexplorer $HOME\\.agents\\skills\n```",
      "这两行**不需要 Node.js，也不需要联网**。会弹出一个文件夹窗口，把 skills 里面**那一排文件夹全部**拖进去。",
      {
        cards: [
          { title: "用 Codex、Cursor", text: "放进 .agents/skills 就行。如果重开以后 Codex 还是说找不到，再复制一份到 .codex/skills（同样的方法，把命令里的 .agents 换成 .codex）。" },
          { title: "用 Claude Code", text: "放进 .claude/skills（把命令里的 .agents 换成 .claude）。" },
        ],
      },
      { tip: "一定是把 skills **里面的**文件夹拖进去，不是把 skills 这个文件夹本身拖进去，也不是把整个 aikey-main 拖进去。", tone: "warn" },
      "## 方法四：豆包电脑版、WorkBuddy",
      "在豆包的「工作任务」里发这一句，它会自己下载、安装：",
      "```\n帮我创建技能：https://github.com/iamzifei/aikey/releases/latest/download/aikey-toolbox.zip\n```",
      "豆包说下载不了：先用浏览器打开上面这个地址，下载 aikey-toolbox.zip（**不用解压**）。然后豆包左侧点「技能·连接器·伙伴」→ 右上角「+ 新建」→「上传技能」，把 zip 拖进去。WorkBuddy 是「专家·技能·连接器」→「添加技能」→「上传本地技能包」，选同一个 zip。",
      { tip: "豆包在澳洲网页版会被拦，注册也要中国手机号。在澳洲优先用 Codex。另外这个 zip 只给豆包和 WorkBuddy 用，Codex、Claude Code 用方法一到三。", tone: "warn" },
      "## 装好了吗？第一次怎么用",
      "1. **完全退出**那个 AI 软件再打开：Mac 按 ⌘ + Q；Windows 在右下角托盘里右键它的图标 →「退出」。\n2. 新开一个对话，输入：",
      "```\n/aikey 新手指南\n```",
      "它会问你两三个问题，用你自己的一件真事带你走一遍，大约 10 分钟。豆包里输入的是 /key 新手指南。",
      "以后不用记命令，**直接说人话**就行：",
      "```\n今天拍什么？\n这条稿子能不能发？\n这个月营收掉了，帮我看看为什么\n```",
      { tip: "它不认 /aikey？直接说「请用 aikey 技能带我走一遍新手指南」。还是不行，问它：「你现在装了哪些技能？装在哪个文件夹？」", tone: "ok" },
      "## 以后怎么更新",
      "技能会更新。方法一、二：同样那句话、同样那行命令再跑一次。方法三：重新下载 ZIP，把新的文件夹拖进去，选「替换」。方法四：同样那句「帮我创建技能」再发一次。",
      "## 卡住了，请人帮忙前准备好这三样",
      "- 你用的是哪个软件、哪种电脑（Mac 还是 Windows）\n- 做到哪个方法的第几步\n- **完整的报错截图**（不会截图看零号课）",
      "只说「装不上」，别人没法帮你。也可以把报错原样复制给 AI，问它「这是什么意思，我下一步怎么办」。",
    ],
    recap: ["先让 Codex 自己装；不行就一行命令；再不行就手动放文件夹。", "没有 npx 就先装 Node.js，装完重开终端；Windows 报「禁止运行脚本」就用 npx.cmd。", "装完完全退出再打开，输入 /aikey 新手指南。"],
  },
  {
    // Facts from ChatCut's own docs, read 2026-12-13: /docs/desktop-app,
    // /docs/agent-plugin and /docs/product-facts. Screenshots are of the real
    // Desktop home screen with the project list and account row covered.
    slug: "chatcut-desktop",
    short: "动手：ChatCut 电脑版 + 你的 Codex / Claude",
    title: "ChatCut 电脑版：用你自己的 Codex、Claude 剪视频，不再多付一份 AI 钱",
    description: "ChatCut 电脑版（Mac、Windows）怎么装；怎么在 ChatCut 里换成你自己的 Codex 或 Claude Code 来剪，用你 ChatGPT、Claude 会员的额度；反过来，怎么在 Codex、Claude 里直接叫 ChatCut 剪视频。哪些免费、哪些还要扣 ChatCut 积分。",
    oneLiner: "已经买了 ChatGPT 或 Claude 会员，就让它们来指挥 ChatCut 剪视频。剪辑、字幕、导出不用再给 ChatCut 付钱。",
    coverAlt: "悉尼港边的咖啡桌上，笔记本电脑开着剪辑时间线，两只发光的纸鹤在键盘上方帮忙",
    body: [
      "[ChatCut](/academy/tools/chatcut) 是用聊天剪视频的工具。网页版里帮你剪的是 **ChatCut 自己的 AI**，用的是 ChatCut 的积分。",
      "装了**电脑版**，就多了一个选择：**让你已经付过钱的 Codex（ChatGPT 家的）或 Claude Code 来剪**。它们动脑子用的是你 ChatGPT、Claude 会员的额度，不扣 ChatCut 的。",
      {
        compare: {
          left: { tag: "网页版", text: "帮你剪的是 ChatCut 自己的 AI，花 ChatCut 的积分。" },
          right: { tag: "电脑版 + 你的 Codex / Claude", text: "帮你剪的是你自己的 AI，花你 ChatGPT / Claude 会员的额度。剪辑、加字幕、导出 1080p，ChatCut 免费版就够。", good: true },
        },
      },
      { tip: "前提：你得有一个能用 Codex 的 ChatGPT 账号（建议 Plus），或者 Claude 的 **Pro 以上**会员。都没有，就先用 ChatCut 自己的 AI。", tone: "warn" },
      "## 第一步：装 ChatCut 电脑版",
      "支持 **Mac**（macOS 13 以上）、**Windows**（Windows 10 以上）和 Linux。最简单的办法：电脑浏览器打开 **chatcut.io/desktop**，下载安装。",
      "会用终端的，复制一行就装好（不需要 Node.js）。**Mac**：按 ⌘ + 空格，输入「终端」，回车，粘贴：",
      "```\ncurl -fsSL https://chatcut.io/install.sh | sh\n```",
      "**Windows**：开始菜单输入「PowerShell」，打开，粘贴：",
      "```\nirm https://chatcut.io/install.ps1 | iex\n```",
      { tip: "这两行要贴进**终端 / PowerShell**，贴进浏览器地址栏是没用的。", tone: "warn" },
      "装好会自动打开。先**登录**你的 ChatCut 账号（免费注册，不用绑卡）。",
      {
        shots: [
          { img: `${G}/chatcut-desktop-1.webp`, text: "这就是电脑版。中间这个框，就是跟 AI 说「怎么剪」的地方，和网页版一样。" },
        ],
      },
      "电脑版比网页版多几样好处：视频**不用先上传**，直接读你电脑里的文件；能导出 4K（要会员）；还能直接导出成**剪映 / CapCut 草稿**，接着在剪映里改。",
      "## 方法一：在 ChatCut 里，换成你自己的 Codex 或 Claude",
      "适合：习惯在 ChatCut 里一边看画面、一边说话剪。",
      "1. 先在电脑上装好 **Codex**（看[ Codex 那一页](/academy/tools/codex)）或 **Claude Code**，并且登录过一次。\n2. 打开 ChatCut，新建或打开一个项目，导入你的视频。\n3. 在 AI 输入框右下角，点**选 AI 的按钮**（平时写着 ChatCut，或者一个模型名字）。",
      {
        shots: [
          { img: `${G}/chatcut-desktop-2.webp`, text: "点输入框右下角这个按钮，在列表里选「Codex」或「Claude Code」。这张图里已经选了 Codex，所以显示的是 GPT 的模型名。" },
        ],
      },
      "- 列表里会有 **ChatCut**，加上你电脑上装了的 **Claude Code**、**Codex**。没装的不会出现。\n- 如果它旁边写着「登录」，点一下，按提示登录你的 ChatGPT 或 Claude 账号。\n- 选好以后，在框里说要怎么剪，比如下面这句，然后发送。",
      "```\n把这段视频去掉停顿和口误，加中文字幕，剪成 60 秒以内的竖屏版\n```",
      "它会直接在时间线上剪。剪完你照样可以自己拖、自己改。",
      { tip: "选了 Codex 或 Claude Code 以后，同一个菜单里还有「设置」，能选模型和思考强度。选项来自你自己的账号，所以每个人看到的可能不一样。", tone: "ok" },
      "## 方法二：在 Codex、Claude 里，直接叫 ChatCut 来剪",
      "适合：你本来就整天开着 Codex 或 Claude Code 干活。不用切到 ChatCut，**在原来的对话里说一句就行**。",
      "ChatCut 电脑版每次打开，都会自动把自己「接」到你电脑上的 Codex、Claude Code 里（技术上叫 MCP，就是给 AI 装了一套剪视频的手）。你只要做三件事：",
      "1. 装好 ChatCut 电脑版，**打开一次**，并且**登录**。\n2. 把 Codex 或 Claude Code **完全退出，再打开**。Mac 按 ⌘ + Q；Windows 在右下角托盘里右键图标 →「退出」。\n3. **新开一个对话**，用大白话说，记得带上「ChatCut」这个词：",
      "```\n用 ChatCut 把我桌面上的 采访.mp4 剪成 3 条 30 秒的短视频，去掉停顿，加中文字幕，导出到桌面\n```",
      "它会自己找到视频、建项目、剪、导出。你可以随时打开 ChatCut 看它剪成什么样，自己再改。",
      { tip: "一定要**新开一个对话**。AI 是在对话开始时才装上 ChatCut 这套「手」的，旧对话里它看不到。", tone: "warn" },
      "### 不知道接上没有？在 ChatCut 里看一眼",
      {
        shots: [
          { img: `${G}/chatcut-desktop-3.webp`, text: "ChatCut 左上角这排小图标，就是「这台电脑上的 Agent」。点开能看到 Codex、Claude Code 有没有接上。" },
        ],
      },
      {
        cards: [
          { title: "写着「连接」「重新连接」「重试」", text: "点一下，ChatCut 会自己修好连接。修完记得把 Codex / Claude 退出重开，再新开对话。" },
          { title: "想让它剪你正打开的这个项目", text: "先在 ChatCut 里打开项目，这个面板里会出现一句「告诉你的 Agent」，复制下来贴给 Codex / Claude。" },
          { title: "用的是别的 AI（不是 Codex、Claude）", text: "点面板右上角「连接任意 Agent」，把复制好的那段话贴给你的 AI。" },
          { title: "新对话里还是没有 ChatCut", text: "多半是 ChatCut 还没登录。先在 ChatCut 里登录，再新开一个对话。重新安装没用。" },
        ],
      },
      { tip: "还没装 ChatCut 也行：在 Codex 或 Claude Code 里发一句 **Read ChatCut.io/desktop to install ChatCut**，它会自己去装。装完照样要登录、重开、新开对话。", tone: "ok" },
      "## 哪些不花 ChatCut 的钱，哪些还要花",
      {
        table: {
          head: ["要做的事", "花谁的钱"],
          rows: [
            ["AI 想怎么剪、动手剪", "你的 ChatGPT / Claude 会员额度"],
            ["剪辑、加字幕、转场、本地导出 1080p", "ChatCut 免费版就能用，不扣积分"],
            ["语音转文字（做字幕要用）", "免费版一共送 5 小时，用完要会员"],
            ["AI 生成视频、图片、配音、音乐", "要 ChatCut 会员，扣 ChatCut 积分"],
            ["导出 4K", "要 ChatCut 会员"],
          ],
        },
      },
      { tip: "让它「生成」东西（AI 视频、配音、换人）就会花 ChatCut 的钱。它会先告诉你大概要多少积分、问你同不同意。**没看清价格，别点同意。**", tone: "warn" },
      "## 卡住了，请人帮忙前准备好这三样",
      "- 你用的是 Mac 还是 Windows，走的是方法一还是方法二\n- ChatCut 左上角那个「这台电脑上的 Agent」面板的截图\n- Codex / Claude 回你的那句话，原样复制下来",
    ],
    recap: [
      "装 ChatCut 电脑版，登录；电脑上再装好 Codex 或 Claude Code。",
      "方法一：ChatCut 输入框右下角，把 ChatCut 换成 Codex 或 Claude Code。方法二：重开 Codex / Claude，新开对话说「用 ChatCut 剪……」。",
      "剪辑、字幕、导出 1080p 不花 ChatCut 的钱；AI 生成视频、配音要会员和积分。",
    ],
  },
];

/** The 用好 AI series on the academy index. */
export const USE_PATH: { title: string; text: string; slugs: string[] }[] = [
  { title: "用起来更顺手", text: "怎么说话、不会打字怎么办、它为什么会忘事", slugs: ["prompts", "voice-and-photo", "memory"] },
  { title: "用得更放心", text: "什么能发给 AI、怎么防骗", slugs: ["privacy", "scams"] },
  { title: "用得更聪明", text: "联网搜索、深度思考和深度研究", slugs: ["web-search", "deep-thinking"] },
  { title: "用在生意上", text: "被 AI 找到、API 钥匙、自动化", slugs: ["ai-search", "api-key", "automation"] },
  { title: "动手装一个技能", text: "AI 钥匙（aikey）安装和使用，Windows 和 Mac", slugs: ["aikey-install"] },
  { title: "动手剪视频", text: "ChatCut 电脑版，用你自己的 Codex、Claude 来剪", slugs: ["chatcut-desktop"] },
];
