import { statusLabel } from "@/lib/leadStatus";

const STATUS_STYLES: Record<string, string> = {
  NEW: "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  NEEDS_REDESIGN_PITCH:
    "border-[#0a0a0a] bg-[#fffbeb] text-[#92400e] dark:border-zinc-700 dark:bg-amber-950/30 dark:text-amber-300",
  NEEDS_SITE_PITCH:
    "border-[#0a0a0a] bg-[#fffbeb] text-[#92400e] dark:border-zinc-700 dark:bg-amber-950/30 dark:text-amber-300",
  IN_SEQUENCE:
    "border-[#0a0a0a] bg-[#f0fdfa] text-[#115e59] dark:border-zinc-700 dark:bg-teal-950/30 dark:text-teal-300",
  REACHED:
    "border-[#0a0a0a] bg-[#eff6ff] text-[#1d4ed8] dark:border-zinc-700 dark:bg-blue-950/30 dark:text-blue-300",
  DECLINED:
    "border-[#0a0a0a] bg-[#fef2f2] text-[#b91c1c] dark:border-zinc-700 dark:bg-red-950/30 dark:text-red-300",
  SUCCESS:
    "border-[#0a0a0a] bg-[#ecfdf5] text-[#047857] dark:border-zinc-700 dark:bg-emerald-950/30 dark:text-emerald-300",
  REPLIED:
    "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-white dark:text-black",
  UNMATCHED:
    "border-[#0a0a0a] bg-[#f5f3ff] text-[#5b21b6] dark:border-zinc-700 dark:bg-violet-950/40 dark:text-violet-300",
};

export function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ??
    "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase ${style}`}
    >
      {statusLabel(status)}
    </span>
  );
}
