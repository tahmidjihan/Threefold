"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Users,
  Clock,
  Send,
  Inbox,
  Code2,
  HelpCircle,
  Layers,
} from "lucide-react";

const pipelineNav = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/pending", label: "Pending Queue", icon: Clock },
  { href: "/outbound", label: "Outbound", icon: Send },
  { href: "/inbox", label: "Inbox", icon: Inbox },
];

const developerNav = [
  { href: "/api-reference", label: "API Reference", icon: Code2 },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[#0a0a0a] bg-white lg:flex dark:border-zinc-800 dark:bg-zinc-900">
      {/* Brand — Threefold: hard border + hard shadow, light/dark aware */}
      <div className="flex items-center gap-3 border-b border-[#0a0a0a] px-4 py-4 dark:border-zinc-800">
        <div className="flex size-8 items-center justify-center border border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-white dark:text-black dark:shadow-[2px_2px_0px_0px_#27272a]">
          <Layers className="size-4" strokeWidth={2.25} aria-hidden />
        </div>
        <div className="leading-none">
          <p className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Threefold
          </p>
          <p className="text-[11px] font-medium tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Dashboard
          </p>
        </div>
      </div>

      <nav
        aria-label="Primary"
        className="flex flex-1 flex-col gap-6 px-3 py-5"
      >
        <div>
          <p className="px-2 text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Pipeline
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {pipelineNav.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-2.5 border px-2.5 py-2 text-sm font-medium transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:focus-visible:outline-zinc-100 ${
                      active
                        ? "border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:shadow-[2px_2px_0px_0px_#27272a]"
                        : "border-transparent bg-white text-[#525252] hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a]"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${active ? "text-white dark:text-black" : "text-[#737373] group-hover:text-[#0a0a0a] dark:text-zinc-500 dark:group-hover:text-zinc-100"}`}
                      strokeWidth={2}
                      aria-hidden
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-2 text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Developer
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {developerNav.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-2.5 border px-2.5 py-2 text-sm font-medium transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] dark:focus-visible:outline-zinc-100 ${
                      active
                        ? "border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:shadow-[2px_2px_0px_0px_#27272a]"
                        : "border-transparent bg-white text-[#525252] hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a]"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${active ? "text-white dark:text-black" : "text-[#737373] group-hover:text-[#0a0a0a] dark:text-zinc-500 dark:group-hover:text-zinc-100"}`}
                      strokeWidth={2}
                      aria-hidden
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="mt-auto border-t border-[#0a0a0a] px-3 py-4 dark:border-zinc-800">
        <Link
          href="/api-reference"
          className="flex items-center gap-2 border border-transparent px-2 py-1.5 text-xs font-medium text-[#737373] transition-colors duration-150 hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:text-zinc-500 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
        >
          <HelpCircle className="size-3.5" aria-hidden />
          Help Centre
        </Link>
        <p className="mt-3 px-2 text-[11px] leading-relaxed text-[#737373] dark:text-zinc-500">
          Threefold · 2px hard shadow · 150ms
        </p>
      </div>
    </aside>
  );
}
