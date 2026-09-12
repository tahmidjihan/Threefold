import type { Lead } from "@/generated/prisma/client";

export const OUTBOUND_STATUSES = [
  "SENT",
  "SCHEDULED",
  "FAILED",
  "BOUNCED",
] as const;

export type OutboundStatus = (typeof OUTBOUND_STATUSES)[number];

export const OUTBOUND_STATUS_LABELS: Record<string, string> = {
  SENT: "Sent",
  SCHEDULED: "Scheduled",
  FAILED: "Failed",
  BOUNCED: "Bounced",
};

export function outboundStatusLabel(status: string): string {
  return OUTBOUND_STATUS_LABELS[status] ?? status;
}

export const OUTBOUND_STATUS_STYLES: Record<string, string> = {
  SENT: "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100",
  SCHEDULED:
    "border-[#0a0a0a] bg-[#fef3c7] text-[#92400e] dark:border-zinc-700 dark:bg-amber-950/40 dark:text-amber-300",
  FAILED:
    "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-white dark:text-black",
  BOUNCED:
    "border-[#0a0a0a] bg-[#fafafa] text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
};

export type DemoOutboundDraft = {
  id: string;
  leadId: string | null;
  leadEmail: string;
  businessName: string;
  subject: string;
  body: string;
  fromAccount: string;
  sequenceStage: number;
  status: "SENT" | "SCHEDULED";
  demo: boolean;
  sentAt: Date;
};

const DEMO_FROM = "outreach@threefold-demo.co.uk";

const FALLBACK_BUSINESSES = [
  { name: "Cedar Grove Dental", email: "hello@cedargrovedental.co.uk" },
  { name: "The 24 Hour Clinic", email: "info@24hourclinic.co.uk" },
  { name: "Brightside Smiles", email: "reception@brightsidesmiles.co.uk" },
  { name: "Kings Cross Physio", email: "contact@kxcphysio.co.uk" },
  { name: "Apple & Oak Hair Studio", email: "book@appleandoak.co.uk" },
  { name: "Marlow Barbers", email: "team@marlowbarbers.co.uk" },
  { name: "Fern & Fable Florists", email: "sayhello@fernandfable.co.uk" },
  { name: "Weber Tandem Bikes", email: "sales@webertandembikes.co.uk" },
  { name: "Holloway Doctor Surgery", email: "reception@hollowaysurgery.co.uk" },
  { name: "Pixie Playgroup", email: "pixie@playgroup-nursery.co.uk" },
  { name: "Garage 27 MOT Centre", email: "book@garage27mot.co.uk" },
  { name: "Lark & Loaf Bakery", email: "bakers@larkandloaf.co.uk" },
  { name: "Northgate Opticians", email: "hello@northgateoptics.co.uk" },
  { name: "Stonebridge Chiropractic", email: "ca@stonebridgechiro.co.uk" },
];

const SUBJECTS = [
  "Quick thought on {business}'s website",
  "Website health check for {business}",
  "Your website vs. competitors — {business}",
  "Noticed {business} could rank higher locally",
  "Mobile speed on {business}'s site",
];

const BODIES = [
  `Hi there,\n\nI was looking at {business}'s website this week and noticed a few quick wins on mobile speed and local search visibility. Happy to send over a free one-page breakdown — no strings attached.\n\nBest,\nSarah\n{from}`,
  `Hello,\n\nA quick one — {business} doesn't show up high for its core local searches, and the homepage load is slower than average for the area. Both are easy fixes.\n\nWant a 2-minute summary?\n\nThanks,\nSarah\n{from}`,
  `Hi,\n\nWe ran a free audit of {business}'s site. Local ranking and mobile load speed popped up as the two easiest wins.\n\nReply and I'll send the full breakdown.\n\nBest,\nSarah\n{from}`,
];

const DAILY_REPLIES = [
  "Thanks Sarah, we actually just redid our site last month - appreciate it though!",
  "Hi, can you send the breakdown over? Happy to take a look.",
  "Not interested right now but thanks for checking in.",
  "Interesting. What would it cost to fix the speed issue?",
  "Who is this and where did you get our email?",
] as const;

export function buildDemoInboundReplies(messages: DemoOutboundDraft[]) {
  const replies: {
    id: string;
    leadId: string | null;
    leadEmail: string;
    businessName: string;
    subject: string;
    body: string;
    receivedAt: Date;
  }[] = [];

  for (const msg of messages.slice(0, 6)) {
    const choice = DAILY_REPLIES[(msg.sentAt.getDate() + replies.length) % DAILY_REPLIES.length];
    replies.push({
      id: `demo_reply_${replies.length + 1}`,
      leadId: msg.leadId,
      leadEmail: msg.leadEmail,
      businessName: msg.businessName,
      subject: `Re: ${msg.subject}`,
      body: choice,
      receivedAt: new Date(msg.sentAt.getTime() + 1000 * 60 * 60 * (5 + replies.length)),
    });
  }

  return replies;
}

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function daysAgo(n: number, hour: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, Math.floor(Math.random() * 45), 0, 0);
  return d;
}

export function buildDemoOutbound(leads: Lead[]): DemoOutboundDraft[] {
  const drafts: DemoOutboundDraft[] = [];

  const usable = leads.filter(
    (l) => l.email && l.status && l.status !== "REPLIED" && !l.sequencePaused,
  );

  // One message per real lead that has an email and hasn't replied yet.
  usable.slice(0, 25).forEach((lead, i) => {
    const business = lead.businessName;
    const sentAt =
      lead.lastContactedAt ??
      daysAgo(Math.min(13, Math.max(0, i % 13)), 9 + (i % 6));
    drafts.push({
      id: `demo_msg_${slug(business)}`,
      leadId: lead.id,
      leadEmail: lead.email as string,
      businessName: business,
      subject: SUBJECTS[i % SUBJECTS.length].replace("{business}", business),
      body: BODIES[i % BODIES.length]
        .replace("{business}", business)
        .replace("{from}", DEMO_FROM),
      fromAccount: DEMO_FROM,
      sequenceStage: lead.sequenceStage,
      status: "SENT",
      demo: true,
      sentAt,
    });
  });

  // Top up with fictional businesses so the demo outbound log never looks empty.
  if (drafts.length < 10) {
    let idx = 0;
    for (const fb of FALLBACK_BUSINESSES) {
      if (drafts.length >= 12) break;
      idx += 1;
      const sentAt = daysAgo(idx % 13, 8 + (idx % 7));
      drafts.push({
        id: `demo_fb_${slug(fb.name)}`,
        leadId: null,
        leadEmail: fb.email,
        businessName: fb.name,
        subject: SUBJECTS[idx % SUBJECTS.length].replace("{business}", fb.name),
        body: BODIES[idx % BODIES.length]
          .replace("{business}", fb.name)
          .replace("{from}", DEMO_FROM),
        fromAccount: DEMO_FROM,
        sequenceStage: idx % 3,
        status: "SENT",
        demo: true,
        sentAt,
      });
    }
  }

  // A week ahead, exactly one scheduled follow-up per demo message shows the queue.
  if (drafts.length > 3) {
    const futureMsg = drafts[1 % drafts.length];
    drafts.push({
      ...futureMsg,
      id: `${futureMsg.id}_followup`,
      sequenceStage: futureMsg.sequenceStage + 1,
      status: "SCHEDULED",
      subject: `Re: ${futureMsg.subject}`,
      sentAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
    });
  }

  return drafts;
}