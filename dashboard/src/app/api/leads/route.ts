import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateLeadId } from "@/lib/ids";
import { serializeLead } from "@/lib/serializers";
import { Prisma } from "@/generated/prisma/client";

// POST /api/leads — insert a newly discovered/scraped lead.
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
  if (typeof businessName !== "string" || businessName.trim() === "") {
    return NextResponse.json(
      { success: false, message: "business_name is required" },
      { status: 400 },
    );
  }

  const hasWebsite = body.has_website;
  if (hasWebsite !== undefined && typeof hasWebsite !== "boolean") {
    return NextResponse.json(
      { success: false, message: "has_website must be a boolean" },
      { status: 400 },
    );
  }

  const auditScore = body.audit_score;
  if (
    auditScore !== undefined &&
    auditScore !== null &&
    typeof auditScore !== "number"
  ) {
    return NextResponse.json(
      { success: false, message: "audit_score must be a number" },
      { status: 400 },
    );
  }

  try {
    const lead = await prisma.lead.create({
      data: {
        id: generateLeadId(),
        businessName,
        phoneNumber: typeof body.phone_number === "string" ? body.phone_number : null,
        email: typeof body.email === "string" ? body.email : null,
        websiteUrl: typeof body.website_url === "string" ? body.website_url : null,
        hasWebsite: hasWebsite ?? false,
        auditScore: auditScore ?? null,
        status: typeof body.status === "string" ? body.status : "NEW",
        source: typeof body.source === "string" ? body.source : null,
        auditBreakdown:
          body.audit_breakdown !== undefined
            ? (body.audit_breakdown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        city: typeof body.city === "string" ? body.city : null,
        country:
          typeof body.country === "string" ? body.country : null,
        postcode: typeof body.postcode === "string" ? body.postcode : null,
        address: typeof body.address === "string" ? body.address : null,
        category: typeof body.category === "string" ? body.category : null,
        lat: typeof body.lat === "number" ? body.lat : null,
        lon: typeof body.lon === "number" ? body.lon : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Lead created successfully",
        data: {
          id: lead.id,
          business_name: lead.businessName,
          status: lead.status,
          sequence_stage: lead.sequenceStage,
          created_at: lead.createdAt.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/leads failed", err);
    return NextResponse.json(
      { success: false, message: "Failed to create lead" },
      { status: 500 },
    );
  }
}

// GET /api/leads — list all leads (used by the dashboard UI).
export async function GET() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    success: true,
    count: leads.length,
    data: leads.map(serializeLead),
  });
}
