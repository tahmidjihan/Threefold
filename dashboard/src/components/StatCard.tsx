import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
}: {
  label: string;
  value: string;
  delta?: number | null;
  deltaLabel?: string;
}) {
  const showDelta = delta !== undefined && delta !== null;
  const positive = (delta ?? 0) >= 0;

  return (
    <div className="flex flex-col border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] transition-all duration-150 hover:shadow-[4px_4px_0px_0px_#0a0a0a] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0a0a0a] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a] dark:hover:shadow-[4px_4px_0px_0px_#27272a] dark:focus-within:outline-zinc-100">
      <p className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-[22px] font-semibold leading-none tracking-tight text-[#0a0a0a] dark:text-zinc-50">
        {value}
      </p>
      {showDelta ? (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span
            className={`inline-flex items-center gap-0.5 border px-1 py-0.5 text-[11px] font-semibold leading-none ${
              positive
                ? "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-white dark:text-black"
                : "border-[#0a0a0a] bg-white text-[#525252] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            {positive ? (
              <ArrowUpRight className="size-3" aria-hidden />
            ) : (
              <ArrowDownRight className="size-3" aria-hidden />
            )}
            {Math.abs(delta ?? 0)}%
          </span>
          <span className="text-[12px] text-[#737373] dark:text-zinc-500">
            {deltaLabel}
          </span>
        </div>
      ) : deltaLabel ? (
        <p className="mt-2 text-[12px] text-[#737373] dark:text-zinc-500">
          {deltaLabel}
        </p>
      ) : null}
    </div>
  );
}
