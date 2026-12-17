import Link from "next/link";
import { Globe, PhoneOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";
import { StatusBadge } from "@/components/StatusBadge";
import { GenerateLeadsForm } from "@/components/GenerateLeadsForm";
import { AddLeadForm } from "@/components/AddLeadForm";
import { FLAGGED_LEAD_STATUSES } from "@/lib/leadStatus";

export const dynamic = "force-dynamic";

type LeadsTab = "leads" | "reached" | "declined" | "success";

const TABS: { key: LeadsTab; label: string }[] = [
  { key: "leads", label: "Leads" },
  { key: "reached", label: "Reached" },
  { key: "declined", label: "Declined" },
  { key: "success", label: "Success" },
];

function whereForTab(tab: LeadsTab) {
  if (tab === "reached") return { status: "REACHED" as const };
  if (tab === "declined") return { status: "DECLINED" as const };
  if (tab === "success") return { status: "SUCCESS" as const };
  // "Leads" tab: only leads not reached or flagged by any kind.
  return { status: { notIn: [...FLAGGED_LEAD_STATUSES] } };
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab: rawTab } = await searchParams;
  const tab: LeadsTab = TABS.some((t) => t.key === rawTab)
    ? (rawTab as LeadsTab)
    : "leads";

  const where = whereForTab(tab);

  const result = await safeQuery(() =>
    Promise.all([
      prisma.lead.findMany({ where, orderBy: { createdAt: "desc" } }),
      prisma.lead.count({ where: { status: { notIn: [...FLAGGED_LEAD_STATUSES] } } }),
      prisma.lead.count({ where: { status: "REACHED" } }),
      prisma.lead.count({ where: { status: "DECLINED" } }),
      prisma.lead.count({ where: { status: "SUCCESS" } }),
    ]),
  );

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const [leads, leadsCount, reachedCount, declinedCount, successCount] = result.data;
  const counts: Record<LeadsTab, number> = {
    leads: leadsCount,
    reached: reachedCount,
    declined: declinedCount,
    success: successCount,
  };

  return (
    <div className="flex flex-col gap-4">
      <GenerateLeadsForm />
      <AddLeadForm />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Leads
          </h1>
          <p className="mt-1 text-xs text-[#737373] dark:text-zinc-500">
            {tab === "leads"
              ? "Unflagged leads only — not reached or flagged."
              : `${TABS.find((t) => t.key === tab)?.label ?? ""} leads.`}
          </p>
        </div>
        <span className="border border-[#0a0a0a] bg-white px-2.5 py-1 text-xs font-semibold text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a]">
          {leads.length} shown
        </span>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lead status tabs">
        {TABS.map((t) => {
          const active = t.key === tab;
          const href = t.key === "leads" ? "/leads" : `/leads?tab=${t.key}`;
          return (
            <Link
              key={t.key}
              href={href}
              role="tab"
              aria-selected={active}
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] ${
                active
                  ? "border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:shadow-[2px_2px_0px_0px_#27272a]"
                  : "border-[#0a0a0a] bg-white text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a]"
              }`}
            >
              <span>{t.label}</span>
              <span className={`border px-1.5 py-0 text-[10px] ${active ? "border-white/30 text-white dark:border-black/20 dark:text-black" : "border-[#0a0a0a] text-[#525252] dark:border-zinc-700 dark:text-zinc-400"}`}>
                {counts[t.key]}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden border border-[#0a0a0a] bg-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#0a0a0a] bg-[#fafafa] text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                <th className="px-3 py-2.5 font-semibold">Business</th>
                <th className="px-3 py-2.5 font-semibold">Location</th>
                <th className="px-3 py-2.5 font-semibold">Contact</th>
                <th className="px-3 py-2.5 font-semibold">Audit score</th>
                <th className="px-3 py-2.5 font-semibold">Status</th>
                <th className="px-3 py-2.5 font-semibold">Stage</th>
                <th className="px-3 py-2.5 font-semibold">Next outreach</th>
                <th className="px-3 py-2.5 font-semibold">Created</th>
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
                      className="font-medium text-[#0a0a0a] underline decoration-transparent underline-offset-4 hover:decoration-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:hover:decoration-zinc-600"
                    >
                      {lead.businessName}
                    </Link>
                    <p className="font-mono text-[11px] text-[#737373] dark:text-zinc-500">
                      {[lead.city, lead.country].filter(Boolean).join(", ") ||
                        (lead.source ?? "—")}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                    {[lead.city, lead.postcode].filter(Boolean).join(" · ") ||
                      "—"}
                    {lead.category && (
                      <p className="font-mono text-[11px] text-[#737373] dark:text-zinc-500">
                        {lead.category}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      {lead.hasWebsite ? (
                        <Globe
                          className="size-3.5 text-[#737373] dark:text-zinc-500"
                          aria-hidden
                        />
                      ) : (
                        <PhoneOff
                          className="size-3.5 text-[#737373] dark:text-zinc-500"
                          aria-hidden
                        />
                      )}
                      <span className="truncate">
                        {lead.phoneNumber ?? lead.email ?? "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                    {lead.auditScore ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                    {lead.sequenceStage}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                    {lead.nextOutreachAt
                      ? lead.nextOutreachAt.toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                    {lead.createdAt.toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-[#737373] dark:text-zinc-500"
                  >
                    {tab === "leads"
                      ? "No unflagged leads. New leads from the backend will appear here."
                      : `No ${tab} leads yet.`}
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
