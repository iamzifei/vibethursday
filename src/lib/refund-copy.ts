/**
 * Words on /refunds (2026-12-03): the refund policy that the ticket pages link
 * to. Kept apart from content.ts like /guide. English is what most ticket
 * buyers read; Traditional is derived by the page.
 *
 * The seven-day window must match the policy picked on each ticketing site.
 * Nothing here may take away rights a buyer has under the Australian Consumer
 * Law, and the last section says so.
 */
export const REFUND_COPY = {
  zh: {
    meta: { title: "退款政策 · Vibe Thursday", description: "在购票网站上买的 Vibe Thursday 门票，怎么退、什么时候能退。" },
    eyebrow: "Vibe Thursday · 门票",
    title: "退款政策",
    lede: "适用于在购票网站（例如 Humanitix、Eventbrite）上买的 Vibe Thursday 门票。",
    sections: [
      { title: "你来不了", items: ["活动开始前 7 天或更早提出，全额退款。", "不到 7 天，一般不退，但可以把票转给朋友，开场前告诉我们名字就行。"] },
      { title: "我们有变动", items: ["我们取消一场，全额退款。", "改了日期、时间或场地，你不方便来，全额退款。我们会用你买票时留的邮箱通知你。"] },
      { title: "怎么申请", items: ["回复你的购票确认邮件，或者在购票页面联系主办方，写上名字和场次。", "退款退回原来的付款方式，多久到账看购票网站和你的银行。"] },
      { title: "你的法定权利", items: ["这份政策不影响你在澳大利亚消费者法下的权利。"] },
    ],
    back: "回首页",
  },
  en: {
    meta: { title: "Refund policy · Vibe Thursday", description: "How refunds work for Vibe Thursday tickets bought on a ticketing site." },
    eyebrow: "Vibe Thursday · Tickets",
    title: "Refund policy",
    lede: "For Vibe Thursday tickets bought on a ticketing site, such as Humanitix or Eventbrite.",
    sections: [
      { title: "If you can't come", items: ["Ask 7 days or more before the session starts and you get a full refund.", "Inside 7 days we generally don't refund, but you can pass your ticket to a friend. Just tell us their name before the session starts."] },
      { title: "If we change something", items: ["If we cancel a session, you get a full refund.", "If we change the date, time or venue and it no longer suits you, you get a full refund. We will email the address you booked with."] },
      { title: "How to ask", items: ["Reply to your ticket confirmation email, or contact the host from the ticket page, with your name and the session date.", "The money goes back to the way you paid. How long it takes depends on the ticketing site and your bank."] },
      { title: "Your legal rights", items: ["Nothing here limits your rights under the Australian Consumer Law."] },
    ],
    back: "Back to the home page",
  },
};

export type RefundCopy = (typeof REFUND_COPY)["zh"];
