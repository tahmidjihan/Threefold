import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";
import { DbErrorNotice } from "@/components/DbErrorNotice";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const result = await safeQuery(() =>
    prisma.reply.findMany({
      orderBy: { receivedAt: "desc" },
      include: { lead: true },
    }),
  );

  if (!result.ok) {
    return <DbErrorNotice message={result.error} />;
  }

  const replies = result.data;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4 border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Inbox
          </h1>
          <p className="mt-1 text-xs text-[#737373] dark:text-zinc-500">
            Replies logged via{" "}
            <code className="border border-[#0a0a0a] bg-white px-1 py-0.5 font-mono text-[11px] font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
              POST /api/inbox/reply
            </code>
          </p>
        </div>
        <span className="border border-[#0a0a0a] bg-white px-2.5 py-1 text-xs font-semibold text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a]">
          {replies.length} replies
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {replies.map((reply) => (
          <div
            key={reply.id}
            className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] transition-shadow duration-150 hover:shadow-[4px_4px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a] dark:hover:shadow-[4px_4px_0px_0px_#27272a]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e5] pb-3 dark:border-zinc-800">
              <div>
                {reply.lead ? (
                  <Link
                    href={`/leads/${reply.lead.id}`}
                    className="font-semibold tracking-tight text-[#0a0a0a] underline decoration-transparent underline-offset-4 hover:decoration-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:text-zinc-100 dark:hover:decoration-zinc-600"
                  >
                    {reply.businessName}
                  </Link>
                ) : (
                  <span className="font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-100">
                    {reply.businessName}
                  </span>
                )}
                <p className="font-mono text-[11px] text-[#737373] dark:text-zinc-500">
                  {reply.leadEmail}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!reply.lead && (
                  <span className="border border-[#0a0a0a] bg-[#0a0a0a] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase dark:border-zinc-100 dark:bg-white dark:text-black">
                    Unmatched
                  </span>
                )}
                <span className="border border-[#0a0a0a] bg-[#fafafa] px-2 py-0.5 font-mono text-[11px] text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                  {reply.receivedAt.toLocaleString()}
                </span>
              </div>
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0a0a0a] dark:text-zinc-100">
              {reply.replySubject}
            </p>
            <p className="mt-1 whitespace-pre-wrap border border-[#e5e5e5] bg-[#fafafa] p-3 text-sm leading-relaxed text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              {reply.replyBody}
            </p>
          </div>
        ))}
        {replies.length === 0 && (
          <div className="border border-dashed border-[#0a0a0a] bg-white p-8 text-center text-sm text-[#737373] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500">
            No replies logged yet.
          </div>
        )}
      </div>
    </div>
  );
}
