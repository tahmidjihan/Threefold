import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildDemoOutbound, buildDemoInboundReplies } from "@/lib/outbound";

type DemoReplyDraft = {
  id: string;
  leadId: string | null;
  leadEmail: string;
  businessName: string;
  subject: string;
  body: string;
  receivedAt: Date;
};

// POST /api/outbound/demo — fill the outbound log (and a few inbox replies)
// with clearly-marked demo messages generated from the real leads table.
export async function POST() {
  try {
    const leads = await prisma.lead.findMany({ orderBy: { createdAt: "asc" } });
    const drafts = buildDemoOutbound(leads);

    if (drafts.length === 0) {
      return NextResponse.json(
        { success: false, message: "No leads to base demo messages on" },
        { status: 400 },
      );
    }

    let created = 0;
    for (const draft of drafts) {
      const existing = await prisma.outboundMessage.findUnique({
        where: { id: draft.id },
      });
      if (existing) continue;
      await prisma.outboundMessage.create({ data: { ...draft } });
      created += 1;
    }

    const replies = buildDemoInboundReplies(drafts) as DemoReplyDraft[];
    let repliesCreated = 0;
    for (const reply of replies) {
      const existing = await prisma.reply.findUnique({
        where: { id: reply.id },
      });
      if (existing) continue;
      await prisma.reply.create({
        data: {
          id: reply.id,
          leadId: reply.leadId,
          leadEmail: reply.leadEmail,
          businessName: reply.businessName,
          replySubject: reply.subject,
          replyBody: reply.body,
          receivedAt: reply.receivedAt,
        },
      });
      repliesCreated += 1;
    }

    const total = await prisma.outboundMessage.count();

    return NextResponse.json({
      success: true,
      message: `${created} demo outbound messages + ${repliesCreated} demo replies seeded`,
      data: {
        created,
        replies_created: repliesCreated,
        total_outbound: total,
      },
    });
  } catch (err) {
    console.error("POST /api/outbound/demo failed", err);
    return NextResponse.json(
      { success: false, message: "Failed to seed demo data" },
      { status: 500 },
    );
  }
}