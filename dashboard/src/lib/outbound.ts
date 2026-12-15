export const OUTBOUND_STATUSES = [
  "SENT",
  "SCHEDULED",
  "FAILED",
  "BOUNCED",
] as const;

export type OutboundStatus = (typeof OUTBOUND_STATUSES)[number];

export const OUTBOUND_STATUS_LABELS: Record<string, string> = {
  SENT: "Sent",
  SCHEDULED: "Scheduled",
  FAILED: "Failed",
  BOUNCED: "Bounced",
};

export function outboundStatusLabel(status: string): string {
  return OUTBOUND_STATUS_LABELS[status] ?? status;
}

export const OUTBOUND_STATUS_STYLES: Record<string, string> = {
  SENT: "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100",
  SCHEDULED:
    "border-[#0a0a0a] bg-[#fef3c7] text-[#92400e] dark:border-zinc-700 dark:bg-amber-950/40 dark:text-amber-300",
  FAILED:
    "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-white dark:text-black",
  BOUNCED:
    "border-[#0a0a0a] bg-[#fafafa] text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
};
