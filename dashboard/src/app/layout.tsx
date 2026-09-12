import type { Metadata } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { prisma } from "@/lib/prisma";
import { safeQuery } from "@/lib/safeQuery";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Threefold | Dashboard",
  description:
    "Threefold lead generation & outbound sequence dashboard — minimalist, token-driven, implementation-ready.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const replyCountResult = await safeQuery(() =>
    prisma.lead.count({ where: { status: "REPLIED" } }),
  );
  const replyCount = replyCountResult.ok ? replyCountResult.data : 0;

  return (
      <html
        lang="en"
        className={`${dmSans.variable} ${geistMono.variable} h-screen overflow-hidden antialiased`}
        suppressHydrationWarning
      >
      <head>
        <script
          // Prevent FOUC — set dark class before paint
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('threefold-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s|| (d?'dark':'light'); if(t==='dark') document.documentElement.classList.add('dark')}catch(e){}})();`,
          }}
        />
      </head>
      <body className="h-screen overflow-hidden bg-[#fafafa] text-[#0a0a0a] selection:bg-[#0a0a0a] selection:text-white dark:bg-[#09090b] dark:text-zinc-100 dark:selection:bg-white dark:selection:text-black">
        {/* Height locked to viewport — overflow inside container only, not full page */}
        <div className="container mx-auto flex h-screen w-full max-w-7xl flex-col overflow-hidden border-x border-[#0a0a0a] bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-1 flex-col overflow-hidden lg:flex-row min-h-0">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#fafafa] dark:bg-zinc-950">
              <Topbar replyCount={replyCount} />
              {/* Mobile nav — Threefold minimalist strip */}
              <nav
                aria-label="Primary — mobile"
                className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#0a0a0a] bg-white px-3 py-2 lg:hidden dark:border-zinc-800 dark:bg-zinc-900"
              >
                <MobileNavLinks />
              </nav>
              <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#fafafa] p-4 sm:p-5 lg:p-6 dark:bg-zinc-950">
                <div className="mx-auto w-full max-w-[1040px]">{children}</div>
              </main>
            </div>
          </div>

          <footer className="flex shrink-0 items-center justify-between border-t border-[#0a0a0a] bg-white px-4 py-2 text-[11px] leading-none text-[#737373] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500">
            <span className="font-medium tracking-wide uppercase">Threefold</span>
            <span className="hidden sm:inline">
              Minimal · Token-driven · WCAG 2.2 AA
            </span>
            <span className="text-[#525252] dark:text-zinc-400">
              DM Sans · 150ms
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}

function MobileNavLinks() {
  const items = [
    { href: "/", label: "Overview" },
    { href: "/leads", label: "Leads" },
    { href: "/pending", label: "Pending" },
    { href: "/outbound", label: "Outbound" },
    { href: "/inbox", label: "Inbox" },
    { href: "/api-reference", label: "API" },
  ];
  return (
    <>
      {items.map((it) => (
        <a
          key={it.href}
          href={it.href}
          className="whitespace-nowrap border border-[#0a0a0a] bg-white px-2.5 py-1 text-xs font-medium text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] transition-[transform,box-shadow,background-color] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a] dark:hover:shadow-[1px_1px_0px_0px_#27272a]"
        >
          {it.label}
        </a>
      ))}
    </>
  );
}
