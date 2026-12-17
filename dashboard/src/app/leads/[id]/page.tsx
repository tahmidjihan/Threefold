import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe, Phone, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";
import { StatusBadge } from "@/components/StatusBadge";
import { LeadStatusActions } from "@/components/LeadStatusActions";

export const dynamic = "force-dynamic";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
      <p className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-[#0a0a0a] dark:text-zinc-100">
        {value}
      </p>
    </div>
  );
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const result = await safeQuery(() =>
    prisma.lead.findUnique({
      where: { id },
      include: { replies: { orderBy: { receivedAt: "desc" } } },
    }),
  );

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const lead = result.data;
  if (!lead) notFound();

  const auditBreakdown =
    lead.auditBreakdown && typeof lead.auditBreakdown === "object"
      ? (lead.auditBreakdown as Record<string, unknown>)
      : null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/leads"
        className="inline-flex w-fit items-center gap-1.5 border border-[#0a0a0a] bg-white px-2.5 py-1 text-xs font-medium text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a] dark:hover:shadow-[1px_1px_0px_0px_#27272a]"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to leads
      </Link>

      <div className="flex flex-col gap-4 border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-[#0a0a0a] sm:text-[24px] dark:text-zinc-50">
              {lead.businessName}
            </h1>
            <p className="mt-1 border border-[#0a0a0a] bg-[#fafafa] px-1.5 py-0.5 font-mono text-[11px] text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              {lead.id}
            </p>
          </div>
          <StatusBadge status={lead.status} />
        </div>
        <div className="border-t border-[#e5e5e5] pt-3 dark:border-zinc-800">
          <LeadStatusActions leadId={lead.id} currentStatus={lead.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="flex flex-col gap-4 border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] lg:col-span-2 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <h2 className="border-b border-[#0a0a0a] pb-2 text-xs font-semibold tracking-widest text-[#0a0a0a] uppercase dark:border-zinc-700 dark:text-zinc-100">
            Lead details
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Field
              label="Phone"
              value={
                lead.phoneNumber ? (
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5 text-[#737373] dark:text-zinc-500" aria-hidden />
                    {lead.phoneNumber}
                  </span>
                ) : (
                  "—"
                )
              }
            />
            <Field
              label="Email"
              value={
                lead.email ? (
                  <span className="flex items-center gap-1.5">
                    <Mail className="size-3.5 text-[#737373] dark:text-zinc-500" aria-hidden />
                    {lead.email}
                  </span>
                ) : (
                  "—"
                )
              }
            />
            <Field
              label="Website"
              value={
                lead.websiteUrl ? (
                  <a
                    href={lead.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#0a0a0a] bg-[#0a0a0a] px-2 py-0.5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:hover:bg-zinc-900 dark:hover:text-white"
                  >
                    <Globe className="size-3.5" aria-hidden />
                    Visit site
                  </a>
                ) : (
                  "No website"
                )
              }
            />
            <Field label="Audit score" value={lead.auditScore ?? "—"} />
            <Field label="Source" value={lead.source ?? "—"} />
            <Field label="Sequence stage" value={lead.sequenceStage} />
            <Field
              label="Sequence paused"
              value={lead.sequencePaused ? "Yes" : "No"}
            />
            <Field label="Sent from" value={lead.sentFromAccount ?? "—"} />
            <Field
              label="Last contacted"
              value={
                lead.lastContactedAt
                  ? lead.lastContactedAt.toLocaleString()
                  : "—"
              }
            />
            <Field
              label="Next outreach"
              value={
                lead.nextOutreachAt
                  ? lead.nextOutreachAt.toLocaleString()
                  : "—"
              }
            />
            <Field
              label="Created"
              value={lead.createdAt.toLocaleString()}
            />
          </div>

          {auditBreakdown && (
            <div className="border-t border-[#0a0a0a] pt-4 dark:border-zinc-700">
              <h3 className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
                Audit breakdown
              </h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(auditBreakdown).map(([key, value]) => (
                  <div
                    key={key}
                    className="border border-[#0a0a0a] bg-[#fafafa] px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <p className="font-mono text-[11px] text-[#737373] dark:text-zinc-500">
                      {key}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0a0a0a] dark:text-zinc-100">
                      {String(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(lead.lastEmailSubject || lead.lastEmailBody) && (
            <div className="border-t border-[#0a0a0a] pt-4 dark:border-zinc-700">
              <h3 className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
                Last email sent
              </h3>
              <p className="mt-2 border border-[#0a0a0a] bg-[#fafafa] px-3 py-2 text-sm font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
                {lead.lastEmailSubject}
              </p>
              <p className="mt-2 whitespace-pre-wrap border border-[#e5e5e5] bg-white p-3 text-sm leading-relaxed text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                {lead.lastEmailBody}
              </p>
            </div>
          )}
        </div>

        <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <h2 className="border-b border-[#0a0a0a] pb-2 text-xs font-semibold tracking-widest text-[#0a0a0a] uppercase dark:border-zinc-700 dark:text-zinc-100">
            Reply history
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {lead.replies.map((reply) => (
              <li
                key={reply.id}
                className="border border-[#0a0a0a] bg-[#fafafa] p-3 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <p className="font-mono text-[11px] text-[#737373] dark:text-zinc-500">
                  {reply.receivedAt.toLocaleString()}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0a0a0a] dark:text-zinc-100">
                  {reply.replySubject}
                </p>
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
                  {reply.replyBody}
                </p>
              </li>
            ))}
            {lead.replies.length === 0 && (
              <li className="border border-dashed border-[#0a0a0a] bg-[#fafafa] p-4 text-center text-sm text-[#737373] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                No replies yet.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
