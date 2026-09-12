import { DatabaseZap } from "lucide-react";

export function DbErrorNotice({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-start gap-3 border border-[#0a0a0a] bg-white p-5 shadow-[4px_4px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[4px_4px_0px_0px_#27272a]">
      <div className="flex items-center gap-2 border border-[#0a0a0a] bg-[#0a0a0a] px-2.5 py-1 text-white dark:border-zinc-100 dark:bg-white dark:text-black">
        <DatabaseZap className="size-4" aria-hidden />
        <p className="text-xs font-semibold tracking-wide uppercase">
          Can&apos;t reach the database
        </p>
      </div>
      <p className="max-w-xl text-sm leading-relaxed text-[#525252] dark:text-zinc-400">
        Set a real{" "}
        <code className="border border-[#0a0a0a] bg-[#fafafa] px-1 py-0.5 font-mono text-xs font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
          DATABASE_URL
        </code>{" "}
        in{" "}
        <code className="border border-[#0a0a0a] bg-[#fafafa] px-1 py-0.5 font-mono text-xs font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
          .env
        </code>
        , then run{" "}
        <code className="border border-[#0a0a0a] bg-[#fafafa] px-1 py-0.5 font-mono text-xs font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
          npx prisma migrate dev
        </code>{" "}
        to create the tables.
      </p>
      <p className="max-w-full overflow-x-auto border border-[#0a0a0a] bg-[#fafafa] px-3 py-2 font-mono text-xs text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
        {message}
      </p>
    </div>
  );
}
