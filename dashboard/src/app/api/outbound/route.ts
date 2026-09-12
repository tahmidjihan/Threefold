import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOutboundId } from "@/lib/ids";
import { serializeOutboundMessage } from "@/lib/serializers";

// GET /api/outbound — list outbound messages, newest first.
export async function GET() {
  const messages = await prisma.outboundMessage.findMany({
    orderBy: { sentAt: "desc" },
    include: { lead: true },
  });

  return NextResponse.json({
    success: true,
    count: messages.length,
    data: messages.map(serializeOutboundMessage),
  });
}

// POST /api/outbound — log a real outbound email dispatch.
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

  const businessName = body.business_name;
  const leadEmail = body.lead_email;
  const subject = body.subject;
  const messageBody = body.body;

  if (typeof businessName !== "string" || businessName.trim() === "") {
    return NextResponse.json(
      { success: false, message: "business_name is required" },
      { status: 400 },
    );
  }
  if (typeof leadEmail !== "string" || leadEmail.trim() === "") {
    return NextResponse.json(
      { success: false, message: "lead_email is required" },
      { status: 400 },
    );
  }
  if (typeof subject !== "string" || typeof messageBody !== "string") {
    return NextResponse.json(
      { success: false, message: "subject and body are required" },
      { status: 400 },
    );
  }

  const status = typeof body.status === "string" ? body.status : "SENT";

  try {
    const sentAt = typeof body.sent_at === "string" ? new Date(body.sent_at) : new Date();
    const leadId = typeof body.lead_id === "string" ? body.lead_id : null;
    const sequenceStage = typeof body.sequence_stage === "number" ? body.sequence_stage : 0;

    let resolvedLeadId = leadId;
    if (!resolvedLeadId) {
      const match = await prisma.lead.findFirst({
        where: { email: { equals: leadEmail, mode: "insensitive" } },
      });
      if (match) resolvedLeadId = match.id;
    }

    const message = await prisma.outboundMessage.create({
      data: {
        id: generateOutboundId(),
        leadId: resolvedLeadId,
        leadEmail,
        businessName,
        subject,
        body: messageBody,
        fromAccount:
          typeof body.from_account === "string" ? body.from_account : null,
        sequenceStage,
        status,
        demo: false,
        sentAt,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Outbound message logged",
        data: serializeOutboundMessage(message),
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/outbound failed", err);
    return NextResponse.json(
      { success: false, message: "Failed to log outbound message" },
      { status: 500 },
    );
  }
}