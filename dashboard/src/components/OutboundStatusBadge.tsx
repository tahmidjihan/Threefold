import {
  outboundStatusLabel,
  OUTBOUND_STATUS_STYLES,
} from "@/lib/outbound";

export function OutboundStatusBadge({ status }: { status: string }) {
  const style =
    OUTBOUND_STATUS_STYLES[status] ??
    "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100";
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase ${style}`}
    >
      {outboundStatusLabel(status)}
    </span>
  );
}