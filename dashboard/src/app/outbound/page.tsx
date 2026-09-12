import Link from "next/link";
import { FlaskConical, Send } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";
import { OutboundStatusBadge } from "@/components/OutboundStatusBadge";
import { SeedDemoButton } from "@/components/SeedDemoButton";

export default async function OutboundPage() {
  const result = await safeQuery(() =>
    prisma.outboundMessage.findMany({
      orderBy: [{ sentAt: "desc" }],
      include: { lead: true },
    }),
  );

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const messages = result.data;
  const sent = messages.filter((m) => m.status === "SENT").length;
  const scheduled = messages.filter((m) => m.status === "SCHEDULED").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Outbound
          </h1>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#737373] dark:text-zinc-500">
            Every message readers from this dashboard. Right now the log runs on
            demo data — real SMTP sending lands here too once wired.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-[#0a0a0a] bg-white px-2.5 py-1 text-xs font-semibold text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a]">
            {messages.length} messages
          </span>
          <span className="border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-1 text-xs font-semibold text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            {sent} sent · {scheduled} scheduled
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#0a0a0a] bg-white p-3 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
        <div className="flex items-center gap-2.5">
          <FlaskConical className="size-4 text-[#737373] dark:text-zinc-500" aria-hidden />
          <p className="text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
            Outbound is in <span className="font-semibold">demo mode</span> —
            no real emails are sent. Seed the log from your collected leads to
            see how it looks.
          </p>
        </div>
        <SeedDemoButton />
      </div>

      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-[#0a0a0a] bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <Send className="size-6 text-[#737373] dark:text-zinc-500" aria-hidden />
          <p className="text-sm text-[#737373] dark:text-zinc-500">
            No outbound messages yet. Add a bucket of demo messages to preview
            the log.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-[#0a0a0a] bg-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#0a0a0a] bg-[#fafafa] text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                  <th className="px-3 py-2.5 font-semibold">Business</th>
                  <th className="px-3 py-2.5 font-semibold">Email</th>
                  <th className="px-3 py-2.5 font-semibold">Subject</th>
                  <th className="px-3 py-2.5 font-semibold">Stage</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e5] dark:divide-zinc-800">
                {messages.map((msg) => (
                  <tr
                    key={msg.id}
                    className="transition-colors duration-150 hover:bg-[#fafafa] dark:hover:bg-zinc-800"
                  >
                    <td className="px-3 py-2.5">
                      {msg.lead ? (
                        <Link
                          href={`/leads/${msg.leadId}`}
                          className="font-medium text-[#0a0a0a] underline decoration-transparent underline-offset-4 hover:decoration-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100"
                        >
                          {msg.businessName}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#0a0a0a] dark:text-zinc-100">
                          {msg.businessName}
                        </span>
                      )}
                      {msg.demo && (
                        <span className="ml-2 border border-[#0a0a0a] bg-[#fafafa] px-1 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-[#737373] uppercase dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500">
                          Demo
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#525252] dark:text-zinc-400">
                      {msg.leadEmail}
                    </td>
                    <td className="max-w-[260px] px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                      <span className="line-clamp-1">{msg.subject}</span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#525252] dark:text-zinc-400">
                      {msg.sequenceStage}
                    </td>
                    <td className="px-3 py-2.5">
                      <OutboundStatusBadge status={msg.status} />
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#737373] dark:text-zinc-500">
                      {msg.sentAt.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}