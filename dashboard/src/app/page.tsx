import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getOverviewData } from "@/lib/overview";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";
import { StatCard } from "@/components/StatCard";
import { DonutChart } from "@/components/DonutChart";
import { DualLineChart } from "@/components/DualLineChart";
import { StatusBadge } from "@/components/StatusBadge";
import { outboundStatusLabel } from "@/lib/outbound";

export const dynamic = "force-dynamic";

const NEEDS_PITCH_STATUSES = new Set([
  "NEEDS_REDESIGN_PITCH",
  "NEEDS_SITE_PITCH",
]);

export default async function OverviewPage() {
  const result = await safeQuery(getOverviewData);

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const data = result.data;

  let needsPitch = 0;
  let inSequence = 0;
  let replied = 0;
  let other = 0;
  for (const g of data.statusGroups) {
    if (NEEDS_PITCH_STATUSES.has(g.status)) needsPitch += g.count;
    else if (g.status === "IN_SEQUENCE") inSequence += g.count;
    else if (g.status === "REPLIED") replied += g.count;
    else other += g.count;
  }

  const donutData = [
    { label: "Needs Pitch", value: needsPitch, color: "#0a0a0a" },
    { label: "In Sequence", value: inSequence, color: "#525252" },
    { label: "Replied", value: replied, color: "#e11d48" },
    { label: "Other", value: other, color: "#a1a1aa" },
  ];

  const chartSeries = [
    {
      key: "collected",
      label: "Collected",
      color: "#0a0a0a",
      data: data.collectedByDate,
    },
    {
      key: "outbound",
      label: "Outbounded",
      color: "#e11d48",
      data: data.outboundByDate,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4 border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] sm:text-[28px] dark:text-zinc-50">
            Overview
          </h1>
          <p className="mt-1 text-xs text-[#737373] dark:text-zinc-500">
            Threefold pipeline summary · collected vs outbounded by date
          </p>
        </div>
        <span className="hidden border border-[#0a0a0a] bg-white px-2 py-1 text-[11px] font-medium tracking-widest text-[#737373] uppercase shadow-[2px_2px_0px_0px_#0a0a0a] sm:inline dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-[2px_2px_0px_0px_#27272a]">
          {data.totalLeads} leads total
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Leads collected"
          value={data.totalLeads.toLocaleString()}
          delta={data.leadsDelta}
          deltaLabel="vs last week"
        />
        <StatCard
          label="Emails found"
          value={data.emailsFound.toLocaleString()}
          deltaLabel={`${data.emailsFoundRate}% of leads`}
        />
        <StatCard
          label="Outbounded"
          value={data.totalOutbound.toLocaleString()}
          delta={data.outboundDelta}
          deltaLabel="vs last week"
        />
        <StatCard
          label="Reply rate"
          value={`${data.replyRate}%`}
          deltaLabel={`${data.repliedCount} replied · ${data.pendingCount} pending`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] xl:col-span-2 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
            <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
              Collected vs outbounded
            </h2>
            <span className="border border-[#0a0a0a] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-wide text-[#525252] uppercase dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              Last 14 days
            </span>
          </div>

          <div className="mt-3 flex items-center gap-4">
            {chartSeries.map((s) => (
              <span
                key={s.key}
                className="flex items-center gap-1.5 text-xs font-medium text-[#525252] dark:text-zinc-400"
              >
                <span
                  className="size-2.5 border border-[#0a0a0a] dark:border-zinc-600"
                  style={{ backgroundColor: s.color }}
                  aria-hidden
                />
                {s.label}
              </span>
            ))}
          </div>

          <div className="mt-3">
            <DualLineChart series={chartSeries} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
            <h2 className="border-b border-[#0a0a0a] pb-2 text-xs font-semibold tracking-widest text-[#0a0a0a] uppercase dark:border-zinc-700 dark:text-zinc-100">
              Lead Pipeline
            </h2>
            <div className="mt-4 flex flex-col items-center">
              <DonutChart
                data={donutData}
                centerLabel="Total Leads"
                centerValue={data.totalLeads.toLocaleString()}
              />
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {donutData.map((d) => (
                <li
                  key={d.label}
                  className="flex items-center gap-2 border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <span
                    className="size-2.5 shrink-0 border border-[#0a0a0a] dark:border-zinc-600"
                    style={{ backgroundColor: d.color }}
                    aria-hidden
                  />
                  <span className="text-xs font-medium text-[#525252] dark:text-zinc-400">
                    {d.label}
                  </span>
                  <span className="ml-auto text-sm font-semibold text-[#0a0a0a] dark:text-zinc-50">
                    {d.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <StatCard
            label="New replies (7d)"
            value={data.newRepliesLast7d.toLocaleString()}
            delta={data.newRepliesDelta}
            deltaLabel="vs prior week"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
            <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
              Recent leads
            </h2>
            <Link
              href="/leads"
              className="flex items-center gap-1 text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a] underline-offset-4 hover:text-[#525252] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:text-zinc-400"
            >
              View all
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#0a0a0a] text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:border-zinc-700 dark:text-zinc-500">
                  <th className="pb-2 pr-3 font-semibold">Business</th>
                  <th className="pb-2 pr-3 font-semibold">Email</th>
                  <th className="pb-2 pr-3 font-semibold">Status</th>
                  <th className="pb-2 font-semibold">Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] dark:divide-zinc-800">
                {data.recentLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors duration-150 hover:bg-[#fafafa] dark:hover:bg-zinc-800"
                  >
                    <td className="py-2.5 pr-3">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-medium text-[#0a0a0a] underline decoration-transparent underline-offset-4 hover:decoration-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:hover:decoration-zinc-500"
                      >
                        {lead.businessName}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[#525252] dark:text-zinc-400">
                      {lead.email ?? "—"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                      {lead.createdAt.toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {data.recentLeads.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-sm text-[#737373] dark:text-zinc-500"
                    >
                      No leads collected yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
            <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
              Outbound
            </h2>
            <Link
              href="/outbound"
              className="flex items-center gap-1 text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a] underline-offset-4 hover:text-[#525252] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:decoration-zinc-600"
            >
              View all
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {data.recentOutbound.map((msg) => (
              <li
                key={msg.id}
                className="border border-[#0a0a0a] bg-[#fafafa] px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              >
                <p className="truncate font-medium text-[#0a0a0a] dark:text-zinc-100">
                  {msg.businessName}
                </p>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-[#737373] dark:text-zinc-500">
                    {msg.subject}
                  </p>
                  <span className="shrink-0 text-[11px] text-[#737373] dark:text-zinc-500">
                    {outboundStatusLabel(msg.status)}
                  </span>
                </div>
              </li>
            ))}
            {data.recentOutbound.length === 0 && (
              <li className="border border-dashed border-[#0a0a0a] bg-[#fafafa] px-3 py-4 text-center text-sm text-[#737373] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                No outbound messages yet.
              </li>
            )}
          </ul>
        </div>

        <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
            <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
              Recent replies
            </h2>
            <Link
              href="/inbox"
              className="flex items-center gap-1 text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a] underline-offset-4 hover:text-[#525252] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:decoration-zinc-600"
            >
              Inbox
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {data.recentReplies.map((reply) => (
              <li
                key={reply.id}
                className="border border-[#0a0a0a] bg-[#fafafa] px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              >
                <p className="truncate font-medium text-[#0a0a0a] dark:text-zinc-100">
                  {reply.businessName}
                </p>
                <p className="truncate text-xs text-[#737373] dark:text-zinc-500">
                  {reply.replySubject}
                </p>
              </li>
            ))}
            {data.recentReplies.length === 0 && (
              <li className="border border-dashed border-[#0a0a0a] bg-[#fafafa] px-3 py-4 text-center text-sm text-[#737373] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                No replies logged yet.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}