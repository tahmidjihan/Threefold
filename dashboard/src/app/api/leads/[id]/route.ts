import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type LastEmailSent = { subject?: string; body?: string };

// PATCH /api/leads/:id — advance a lead's sequence stage / outreach schedule.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { success: false, message: `Lead ${id} not found` },
      { status: 404 },
    );
  }

  const data: Record<string, unknown> = {};

  if (typeof body.sequence_stage === "number") {
    data.sequenceStage = body.sequence_stage;
  }
  if (typeof body.status === "string") {
    data.status = body.status;
  }
  if (typeof body.sent_from_account === "string") {
    data.sentFromAccount = body.sent_from_account;
  }
  if (typeof body.last_contacted_at === "string") {
    data.lastContactedAt = new Date(body.last_contacted_at);
  }
  if (typeof body.next_outreach_at === "string") {
    data.nextOutreachAt = new Date(body.next_outreach_at);
  }
  if (body.last_email_sent && typeof body.last_email_sent === "object") {
    const lastEmailSent = body.last_email_sent as LastEmailSent;
    if (typeof lastEmailSent.subject === "string") {
      data.lastEmailSubject = lastEmailSent.subject;
    }
    if (typeof lastEmailSent.body === "string") {
      data.lastEmailBody = lastEmailSent.body;
    }
  }

  const lead = await prisma.lead.update({
    where: { id },
    data,
  });

  const message =
    typeof body.sequence_stage === "number"
      ? `Lead ${lead.id} updated to Stage ${lead.sequenceStage}`
      : `Lead ${lead.id} updated`;

  return NextResponse.json({
    success: true,
    message,
    data: {
      id: lead.id,
      sequence_stage: lead.sequenceStage,
      status: lead.status,
      next_outreach_at: lead.nextOutreachAt
        ? lead.nextOutreachAt.toISOString()
        : null,
    },
  });
}
