import { prisma } from "@/lib/prisma";

function pctChange(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Math.round(((curr - prev) / prev) * 100);
}

function dayKey(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

function fillSeries(
  now: Date,
  items: { createdAt?: Date; sentAt?: Date }[],
  field: "createdAt" | "sentAt",
) {
  const buckets = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    buckets.set(dayKey(d), 0);
  }
  for (const item of items) {
    const value = item[field];
    if (!value) continue;
    const key = dayKey(value);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return Array.from(buckets.entries()).map(([date, value]) => ({
    label: new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    value,
  }));
}

export async function getOverviewData() {
  const now = new Date();
  const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const d14 = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const [
    totalLeads,
    leadsLast7d,
    leadsPrev7d,
    emailsFound,
    pendingCount,
    repliedCount,
    contactedCount,
    totalOutbound,
    outboundLast7d,
    outboundPrev7d,
    newRepliesLast7d,
    newRepliesPrev7d,
    statusGroups,
    recentLeads,
    recentReplies,
    recentOutbound,
    leadsInWindow,
    outboundInWindow,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { createdAt: { gte: d7 } } }),
    prisma.lead.count({ where: { createdAt: { gte: d14, lt: d7 } } }),
    prisma.lead.count({ where: { email: { not: null } } }),
    prisma.lead.count({
      where: {
        status: { not: "REPLIED" },
        sequencePaused: false,
        OR: [{ nextOutreachAt: null }, { nextOutreachAt: { lte: now } }],
      },
    }),
    prisma.lead.count({ where: { status: "REPLIED" } }),
    prisma.lead.count({ where: { lastContactedAt: { not: null } } }),
    prisma.outboundMessage.count(),
    prisma.outboundMessage.count({ where: { sentAt: { gte: d7 } } }),
    prisma.outboundMessage.count({
      where: { sentAt: { gte: d14, lt: d7 } },
    }),
    prisma.reply.count({ where: { createdAt: { gte: d7 } } }),
    prisma.reply.count({ where: { createdAt: { gte: d14, lt: d7 } } }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.reply.findMany({
      orderBy: { receivedAt: "desc" },
      include: { lead: true },
      take: 5,
    }),
    prisma.outboundMessage.findMany({
      orderBy: { sentAt: "desc" },
      include: { lead: true },
      take: 5,
    }),
    prisma.lead.findMany({
      where: { createdAt: { gte: d14 } },
      select: { createdAt: true },
    }),
    prisma.outboundMessage.findMany({
      where: { sentAt: { gte: d14 } },
      select: { sentAt: true },
    }),
  ]);

  const replyRate =
    contactedCount > 0 ? Math.round((repliedCount / contactedCount) * 100) : 0;

  const collectedByDate = fillSeries(now, leadsInWindow, "createdAt");
  const outboundByDate = fillSeries(now, outboundInWindow, "sentAt");

  return {
    totalLeads,
    leadsDelta: pctChange(leadsLast7d, leadsPrev7d),
    emailsFound,
    emailsFoundRate:
      totalLeads > 0 ? Math.round((emailsFound / totalLeads) * 100) : 0,
    pendingCount,
    repliedCount,
    replyRate,
    totalOutbound,
    outboundDelta: pctChange(outboundLast7d, outboundPrev7d),
    newRepliesLast7d,
    newRepliesDelta: pctChange(newRepliesLast7d, newRepliesPrev7d),
    statusGroups: statusGroups.map((g) => ({
      status: g.status,
      count: g._count._all,
    })),
    recentLeads,
    recentReplies,
    recentOutbound,
    collectedByDate,
    outboundByDate,
  };
}

export type OverviewData = Awaited<ReturnType<typeof getOverviewData>>;