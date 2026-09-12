import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/inbox/reply — log an inbound reply and pause outreach for the lead.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const leadEmail = body.lead_email;
  const businessName = body.business_name;
  const replySubject = body.reply_subject;
  const replyBody = body.reply_body;
  const receivedAt = body.received_at;

  if (typeof leadEmail !== "string" || leadEmail.trim() === "") {
    return NextResponse.json(
      { success: false, message: "lead_email is required" },
      { status: 400 },
    );
  }
  if (typeof businessName !== "string" || businessName.trim() === "") {
    return NextResponse.json(
      { success: false, message: "business_name is required" },
      { status: 400 },
    );
  }
  if (typeof replySubject !== "string" || typeof replyBody !== "string") {
    return NextResponse.json(
      { success: false, message: "reply_subject and reply_body are required" },
      { status: 400 },
    );
  }

  const receivedAtDate =
    typeof receivedAt === "string" ? new Date(receivedAt) : new Date();

  // Match by email first (the primary key the sender provides), falling back
  // to an exact business_name match for leads created before an email was known.
  let lead = await prisma.lead.findFirst({
    where: { email: { equals: leadEmail, mode: "insensitive" } },
  });
  if (!lead) {
    lead = await prisma.lead.findFirst({
      where: { businessName: { equals: businessName, mode: "insensitive" } },
    });
  }

  if (lead) {
    lead = await prisma.lead.update({
      where: { id: lead.id },
      data: {
        status: "REPLIED",
        sequencePaused: true,
        email: lead.email ?? leadEmail,
      },
    });
  }

  const reply = await prisma.reply.create({
    data: {
      leadId: lead?.id ?? null,
      leadEmail,
      businessName,
      replySubject,
      replyBody,
      receivedAt: receivedAtDate,
    },
  });

  return NextResponse.json({
    success: true,
    message: lead
      ? "Reply logged and lead status set to REPLIED"
      : "Reply logged, but no matching lead was found",
    data: {
      reply_id: reply.id,
      lead_id: lead?.id ?? null,
      status: lead?.status ?? "UNMATCHED",
      sequence_paused: lead?.sequencePaused ?? false,
    },
  });
}
