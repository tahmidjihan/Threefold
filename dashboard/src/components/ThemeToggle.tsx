"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("threefold:theme", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("threefold:theme", callback);
  };
}

function getTheme(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerTheme(): "light" | "dark" {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("threefold-theme", next);
    window.dispatchEvent(new Event("threefold:theme"));
  }

  return (
    <button
      type="button"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      aria-pressed={theme === "dark"}
      onClick={toggle}
      className="flex size-8 items-center justify-center border border-transparent bg-white text-[#525252] transition-all duration-150 hover:border-[#0a0a0a] hover:bg-[#fafafa] hover:text-[#0a0a0a] hover:shadow-[2px_2px_0px_0px_#0a0a0a] focus-visible:border-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-transparent dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:hover:shadow-[2px_2px_0px_0px_#27272a] dark:focus-visible:outline-zinc-100"
    >
      {theme === "dark" ? (
        <Sun className="size-4" aria-hidden />
      ) : (
        <Moon className="size-4" aria-hidden />
      )}
    </button>
  );
}