import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeLead } from "@/lib/serializers";

const EXCLUDED_FROM_QUEUE = ["REPLIED", "REACHED", "DECLINED", "SUCCESS"];

// GET /api/leads/pending — leads due for their next outreach email step.
export async function GET() {
  const now = new Date();

  const leads = await prisma.lead.findMany({
    where: {
      status: { notIn: EXCLUDED_FROM_QUEUE },
      sequencePaused: false,
      OR: [{ nextOutreachAt: null }, { nextOutreachAt: { lte: now } }],
    },
    orderBy: [{ nextOutreachAt: { sort: "asc", nulls: "first" } }],
  });

  return NextResponse.json({
    success: true,
    count: leads.length,
    data: leads.map(serializeLead),
  });
}
