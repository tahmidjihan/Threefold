"use client";

import { useRouter, usePathname } from "next/navigation";
import { Bell, RefreshCw, Globe, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

const BREADCRUMB_LABELS: Record<string, string> = {
  "/": "Overview",
  "/leads": "Leads",
  "/pending": "Pending Queue",
  "/outbound": "Outbound",
  "/inbox": "Inbox",
  "/api-reference": "API Reference",
};

function breadcrumbFor(pathname: string) {
  if (BREADCRUMB_LABELS[pathname]) return BREADCRUMB_LABELS[pathname];
  if (pathname.startsWith("/leads/")) return "Lead Detail";
  return "Dashboard";
}

export function Topbar({ replyCount }: { replyCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const label = breadcrumbFor(pathname);

  return (
    <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#0a0a0a] bg-white px-4 sm:px-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex min-w-0 items-center gap-1.5 text-sm">
        <span className="hidden text-[#737373] sm:inline dark:text-zinc-500">
          Dashboards
        </span>
        <ChevronRight
          className="hidden size-3.5 text-[#737373] sm:block dark:text-zinc-500"
          aria-hidden
        />
        <span className="truncate font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
          {label}
        </span>
        <span className="ml-2 hidden border border-[#0a0a0a] bg-[#fafafa] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#525252] sm:inline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
          {pathname}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <ThemeToggle />

        <button
          type="button"
          aria-label="Refresh"
          onClick={() => router.refresh()}
          className="flex size-8 items-center justify-center border border-transparent bg-white text-[#525252] transition-all duration-150 hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] focus-visible:border-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-transparent dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
        >
          <RefreshCw className="size-4" aria-hidden />
        </button>

        <a
          href="/inbox"
          aria-label={`Replies${replyCount > 0 ? `, ${replyCount} new` : ""}`}
          className="relative flex size-8 items-center justify-center border border-transparent bg-white text-[#525252] transition-all duration-150 hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] focus-visible:border-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-transparent dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
        >
          <Bell className="size-4" aria-hidden />
          {replyCount > 0 && (
            <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center border border-[#0a0a0a] bg-[#0a0a0a] text-[9px] font-bold leading-none text-white dark:border-zinc-100 dark:bg-white dark:text-black">
              {replyCount > 9 ? "9+" : replyCount}
            </span>
          )}
        </a>

        <a
          href="/api-reference"
          aria-label="API Reference"
          className="flex size-8 items-center justify-center border border-transparent bg-white text-[#525252] transition-all duration-150 hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] focus-visible:border-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-transparent dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
        >
          <Globe className="size-4" aria-hidden />
        </a>
      </div>
    </header>
  );
}
