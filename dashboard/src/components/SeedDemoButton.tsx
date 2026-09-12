"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";

export function SeedDemoButton() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );

  async function seed() {
    setState("loading");
    try {
      const res = await fetch("/api/outbound/demo", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setState("error");
        return;
      }
      setState("done");
      router.refresh();
    } catch {
      setState("error");
    }
  }

  const label =
    state === "loading"
      ? "Seeding…"
      : state === "done"
        ? "Demo data added"
        : state === "error"
          ? "Try again"
          : "Seed demo data";

  return (
    <button
      type="button"
      onClick={seed}
      disabled={state === "loading"}
      className="inline-flex items-center gap-1.5 border border-[#0a0a0a] bg-[#0a0a0a] px-3 py-1.5 text-xs font-semibold text-white shadow-[2px_2px_0px_0px_#0a0a0a] transition-all duration-150 hover:bg-white hover:text-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-100 dark:bg-white dark:text-black dark:hover:bg-zinc-900 dark:hover:text-white dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
      aria-live="polite"
    >
      {state === "loading" ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
      ) : (
        <Sparkles className="size-3.5" aria-hidden />
      )}
      {label}
    </button>
  );
}