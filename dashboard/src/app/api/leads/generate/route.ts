import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateLeadId } from "@/lib/ids";
import type { Prisma } from "@/generated/prisma/client";
import {
  DEFAULT_CATEGORIES,
  generateLeadsLive,
} from "@/lib/leadgen";

/**
 * POST /api/leads/generate — called from the dashboard frontend.
 * Body: { country?, city (required), area?, quantity?, categories?, minAuditScore? }
 * Runs live OSM discovery and inserts results as NEW leads.
 */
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

  const city = typeof body.city === "string" ? body.city.trim() : "";
  if (!city) {
    return NextResponse.json(
      { success: false, message: "city is required (e.g. London)" },
      { status: 400 },
    );
  }

  const country =
    typeof body.country === "string" && body.country.trim()
      ? body.country.trim()
      : "UK";
  const area = typeof body.area === "string" ? body.area.trim() : "";

  let quantity = 20;
  if (typeof body.quantity === "number" && Number.isFinite(body.quantity)) {
    quantity = Math.min(Math.max(Math.round(body.quantity), 1), 100);
  }

  let categories: string[] = DEFAULT_CATEGORIES;
  if (Array.isArray(body.categories) && body.categories.length > 0) {
    categories = body.categories
      .filter((c): c is string => typeof c === "string")
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (!categories.length) categories = DEFAULT_CATEGORIES;
  }

  let minAuditScore = 0;
  if (
    typeof body.minAuditScore === "number" &&
    Number.isFinite(body.minAuditScore)
  ) {
    minAuditScore = Math.min(Math.max(Math.round(body.minAuditScore), 0), 100);
  }

  const params = { country, city, area, quantity, categories, minAuditScore };
  const started = Date.now();

  try {
    const { leads, resolvedArea } = await generateLeadsLive(params);

    let inserted = 0;
    const skipped = { duplicates: 0, errors: 0 };
    const createdIds: string[] = [];

    for (const lead of leads) {
      // dedupe on name + postcode (case-insensitive)
      const existing = await prisma.lead.findFirst({
        where: {
          businessName: { equals: lead.businessName, mode: "insensitive" },
          postcode: lead.postcode,
        },
        select: { id: true },
      });
      if (existing) {
        skipped.duplicates += 1;
        continue;
      }
      try {
        const created = await prisma.lead.create({
          data: {
            id: generateLeadId(),
            businessName: lead.businessName,
            phoneNumber: lead.phoneNumber,
            email: null,
            websiteUrl: lead.websiteUrl,
            hasWebsite: Boolean(lead.websiteUrl),
            auditScore: lead.auditScore,
            status: "NEW",
            source: "dashboard-live-osm",
            auditBreakdown:
              lead.auditBreakdown as unknown as Prisma.InputJsonValue,
            city: lead.city,
            country: lead.country,
            postcode: lead.postcode,
            address: lead.address,
            category: lead.category,
            lat: lead.lat,
            lon: lead.lon,
          },
          select: { id: true },
        });
        createdIds.push(created.id);
        inserted += 1;
      } catch {
        skipped.errors += 1;
      }
    }

    // record job history (best-effort — table exists after migration)
    try {
      await prisma.leadGeneration.create({
        data: {
          country,
          city,
          area: area || null,
          quantity,
          categories,
          minAuditScore,
          status: "COMPLETED",
          found: leads.length,
          inserted,
        },
      });
    } catch {
      // migration not yet applied — don't fail the request
    }

    return NextResponse.json(
      {
        success: true,
        message: `Generated ${inserted} leads for ${resolvedArea}`,
        data: {
          resolvedArea,
          params,
          found: leads.length,
          inserted,
          skipped,
          leadIds: createdIds,
          elapsedMs: Date.now() - started,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lead generation failed";

    try {
      await prisma.leadGeneration.create({
        data: {
          country,
          city,
          area: area || null,
          quantity,
          categories,
          minAuditScore,
          status: "FAILED",
          found: 0,
          inserted: 0,
          error: message.slice(0, 500),
        },
      });
    } catch {
      // ignore
    }

    console.error("POST /api/leads/generate failed", err);
    return NextResponse.json(
      { success: false, message },
      { status: 502 },
    );
  }
}

/** GET /api/leads/generate — recent generation jobs. */
export async function GET() {
  try {
    const jobs = await prisma.leadGeneration.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return NextResponse.json({ success: true, count: jobs.length, data: jobs });
  } catch {
    return NextResponse.json({
      success: true,
      count: 0,
      data: [],
      note: "Run migration 20260911000000_add_lead_geo_and_generations first.",
    });
  }
}
