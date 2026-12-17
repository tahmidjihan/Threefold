import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const EXCLUDED_FROM_QUEUE = ["REPLIED", "REACHED", "DECLINED", "SUCCESS"];

export default async function PendingQueuePage() {
  const now = new Date();

  const result = await safeQuery(() =>
    prisma.lead.findMany({
      where: {
        status: { notIn: EXCLUDED_FROM_QUEUE },
        sequencePaused: false,
        OR: [{ nextOutreachAt: null }, { nextOutreachAt: { lte: now } }],
      },
      orderBy: [{ nextOutreachAt: { sort: "asc", nulls: "first" } }],
    }),
  );

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const leads = result.data;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4 border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Pending Queue
          </h1>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#737373] dark:text-zinc-500">
            Leads due for their next outreach step —{" "}
            <code className="border border-[#0a0a0a] bg-white px-1 py-0.5 font-mono text-[11px] font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
              GET /api/leads/pending
            </code>
          </p>
        </div>
        <span className="border border-[#0a0a0a] bg-[#0a0a0a] px-2.5 py-1 text-xs font-semibold text-white dark:border-zinc-100 dark:bg-white dark:text-black">
          {leads.length} due
        </span>
      </div>

      <div className="overflow-hidden border border-[#0a0a0a] bg-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#0a0a0a] bg-[#fafafa] text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                <th className="px-3 py-2.5 font-semibold">Business</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Stage</th>
                <th className="px-3 py-2.5 font-semibold">Last contacted</th>
                <th className="px-3 py-2.5 font-semibold">Due since</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5] dark:divide-zinc-800">
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  className="transition-colors duration-150 hover:bg-[#fafafa] dark:hover:bg-zinc-800"
                >
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="font-medium text-[#0a0a0a] underline decoration-transparent underline-offset-4 hover:decoration-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100"
                    >
                      {lead.businessName}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                    {lead.sequenceStage}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                    {lead.lastContactedAt
                      ? lead.lastContactedAt.toLocaleString()
                      : "Never"}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                    {lead.nextOutreachAt
                      ? lead.nextOutreachAt.toLocaleString()
                      : "New lead"}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-[#737373] dark:text-zinc-500"
                  >
                    Nothing due right now — the queue is clear.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
