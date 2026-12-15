"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Action = {
  label: string;
  status: string;
  tone: "primary" | "neutral" | "danger" | "success";
};

function actionsForStatus(status: string): Action[] {
  switch (status) {
    case "REACHED":
      return [
        { label: "Mark as Declined", status: "DECLINED", tone: "danger" },
        { label: "Mark as Success", status: "SUCCESS", tone: "success" },
        { label: "Back to Leads", status: "NEW", tone: "neutral" },
      ];
    case "DECLINED":
      return [
        { label: "Mark as Reached", status: "REACHED", tone: "primary" },
        { label: "Back to Leads", status: "NEW", tone: "neutral" },
      ];
    case "SUCCESS":
      return [
        { label: "Mark as Reached", status: "REACHED", tone: "primary" },
        { label: "Back to Leads", status: "NEW", tone: "neutral" },
      ];
    default:
      return [
        { label: "Mark as Reached", status: "REACHED", tone: "primary" },
        { label: "Mark as Declined", status: "DECLINED", tone: "danger" },
        { label: "Mark as Success", status: "SUCCESS", tone: "success" },
      ];
  }
}

function toneClass(tone: Action["tone"]): string {
  switch (tone) {
    case "primary":
      return "border-[#0a0a0a] bg-[#0a0a0a] text-white hover:bg-white hover:text-[#0a0a0a] dark:border-zinc-100 dark:bg-white dark:text-black dark:hover:bg-zinc-900 dark:hover:text-white";
    case "danger":
      return "border-[#b91c1c] bg-white text-[#b91c1c] hover:bg-[#fef2f2] dark:border-red-400 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/30";
    case "success":
      return "border-[#047857] bg-white text-[#047857] hover:bg-[#ecfdf5] dark:border-emerald-400 dark:bg-zinc-900 dark:text-emerald-300 dark:hover:bg-emerald-950/30";
    default:
      return "border-[#0a0a0a] bg-white text-[#0a0a0a] hover:bg-[#fafafa] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";
  }
}

export function LeadStatusActions({
  leadId,
  currentStatus,
}: {
  leadId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState<string | null>(null);

  async function updateStatus(nextStatus: string) {
    setError(null);
    setBusyStatus(nextStatus);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await res.json().catch(() => null)) as
        | { success?: boolean; message?: string }
        | null;
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || `Failed to update status (${res.status})`);
      }
      startTransition(() => {
        router.refresh();
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setBusyStatus(null);
    }
  }

  const actions = actionsForStatus(currentStatus);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
        Actions
      </p>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => {
          const busy = busyStatus === action.status || (pending && busyStatus !== null);
          return (
            <button
              key={action.status}
              type="button"
              disabled={busyStatus !== null || pending}
              onClick={() => updateStatus(action.status)}
              className={`inline-flex items-center border px-3 py-1.5 text-xs font-semibold shadow-[2px_2px_0px_0px_#0a0a0a] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-[2px_2px_0px_0px_#27272a] dark:hover:shadow-[1px_1px_0px_0px_#27272a] ${toneClass(action.tone)}`}
            >
              {busy && busyStatus === action.status ? "Updating..." : action.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs text-[#b91c1c] dark:text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
