---
name: brutal-minimalist-design
description: Brutal-minimalist design system — hard borders, hard shadows, monochrome + single accent, token-driven. Use when the user asks to build any dashboard, landing, admin UI, or data-heavy page in a brutal-minimalist style. Triggers on "brutal minimalist", "brutalist UI", "hard shadow design", "minimal brutal", "neo-brutalist".
license: MIT
metadata:
  author: you
  version: "1.0.0"
---

# Brutal Minimalist Design — AI Agent Skill

> Distilled from the Threefold dashboard (`dashboard/src/app/globals.css`, `dashboard/src/app/layout.tsx`, `dashboard/src/components/*`). Reusable for any future project.

## 1. Philosophy

- **Honest surfaces.** Flat colors, 1px hard borders, 2–4px hard shadows offset at 0 blur. No glassmorphism, no `backdrop-filter`, no soft `shadow-lg`.
- **Square is default.** Radius = 0 everywhere. Depth comes from border + shadow, not rounding.
- **Monochrome + one scalpel accent.** Black/white/gray base. One accent (e.g. rose `#e11d48`, or your brand) reserved for *one* meaning (success / primary data line). Everything else stays gray.
- **Token or it doesn't exist.** No ad-hoc hex. Every color/spacing/motion is a CSS variable.
- **150ms only.** One duration, one easing `cubic-bezier(0.2,0,0,1)`. No springs.

## 2. Tokens

Copy this to `globals.css`:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

:root {
  color-scheme: light;
  --background: #fafafa;
  --foreground: #0a0a0a;
  --color-border-default: #0a0a0a;
  --color-text-primary: #0a0a0a;
  --color-text-secondary: #525252;
  --color-text-tertiary: #737373;
  --color-surface-muted: #ffffff;
  --color-surface-raised: #fafafa;
  --color-surface-base: #000000;
  --shadow-1: 2px 2px 0 0 #0a0a0a;
  --shadow-2: 4px 4px 0 0 #0a0a0a;
  --motion-instant: 150ms;
  --motion-ease: cubic-bezier(0.2, 0, 0, 1);
}
.dark {
  color-scheme: dark;
  --background: #09090b;
  --foreground: #fafafa;
  --color-border-default: #27272a; /* zinc-800 */
  --color-text-primary: #fafafa;
  --color-text-secondary: #a1a1aa;
  --color-text-tertiary: #71717a;
  --color-surface-muted: #18181b;
  --color-surface-raised: #09090b;
  --color-surface-base: #ffffff;
  --shadow-1: 2px 2px 0 0 #fafafa;
  --shadow-2: 4px 4px 0 0 #fafafa;
}
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-dm-sans);
  --font-mono: var(--font-geist-mono);
}

/* hard scrollbar — 12px, no radius */
* { scrollbar-width: thin; scrollbar-color: var(--color-border-default) var(--color-surface-raised); }
::-webkit-scrollbar { width: 12px; height: 12px; }
::-webkit-scrollbar-track { background: var(--color-surface-raised); border-left: 1px solid var(--color-border-default); }
::-webkit-scrollbar-thumb { background: var(--color-border-default); border-radius: 0; border: 1px solid var(--color-border-default); }

/* focus — never invisible */
*:focus-visible { outline: 2px solid var(--color-border-default); outline-offset: 2px; }
*:focus:not(:focus-visible) { outline: none; }

/* selection — inverted */
::selection { background: #0a0a0a; color: #fff; }
.dark ::selection { background: #fafafa; color: #09090b; }
```

**Type:** `DM Sans` for UI, `Geist Mono` for code/emails/paths only. Loaded via `next/font/google`.

| Style | Class |
|---|---|
| Page title | `text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50` |
| Card title | `text-sm font-semibold tracking-tight` |
| Label | `text-[11px] font-semibold tracking-widest uppercase text-[#737373] dark:text-zinc-500` |
| Body | `text-sm text-[#525252] dark:text-zinc-400` |
| Value | `text-[22px] font-semibold leading-none tracking-tight` |
| Mono | `font-mono text-[11px] text-[#737373]` |

## 3. Shell

Viewport-locked — only the content scrolls:

```
<html class="h-screen overflow-hidden">
  <body class="h-screen overflow-hidden bg-[#fafafa] dark:bg-[#09090b]">
    <div class="container mx-auto flex h-screen max-w-7xl flex-col overflow-hidden border-x border-[#0a0a0a] dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div class="flex flex-1 overflow-hidden lg:flex-row min-h-0">
        <aside class="hidden w-[248px] shrink-0 border-r border-[#0a0a0a] lg:flex dark:border-zinc-800">...</aside>
        <div class="flex flex-1 flex-col overflow-hidden bg-[#fafafa] dark:bg-zinc-950">
          <header class="h-[56px] shrink-0 border-b border-[#0a0a0a] dark:border-zinc-800">...</header>
          <nav class="lg:hidden flex gap-1.5 overflow-x-auto border-b px-3 py-2">...</nav>
          <main class="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6">
            <div class="mx-auto max-w-[1040px]">{children}</div>
          </main>
        </div>
      </div>
      <footer class="flex shrink-0 justify-between border-t px-4 py-2 text-[11px] uppercase">...</footer>
    </div>
  </body>
</html>
```

- Add FOUC guard in `<head>`: read `localStorage['theme']` before paint, toggle `document.documentElement.classList`.
- Sidebar brand = `size-8` square `border bg-black text-white shadow-[2px_2px_0px_0px_#0a0a0a]` with icon.
- Nav active = **only solid-fill element** in UI: `border-black bg-black text-white shadow-[2px_2px_0px_0px_#0a0a0a]` (dark flips to `bg-white text-black`). Inactive = `border-transparent text-[#525252] hover:border-black hover:bg-[#fafafa] hover:shadow`.
- Topbar right: `size-8` icon buttons (`lucide-react size-4`) with `border-transparent → hover:border-black hover:shadow`.

## 4. Components

### Card
```
border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900
hover:shadow-[4px_4px_0px_0px_#0a0a0a]
```
Header inside: `border-b border-[#0a0a0a] pb-3` + `text-sm font-semibold`.

### Stat Card
```
[11px label uppercase]
[22px value 600]
[chip + 12px deltaLabel]
```
Delta chip: `border px-1 py-0.5 text-[11px] font-semibold` + `ArrowUpRight/DownRight size-3`. Positive = `bg-black text-white`, negative = `bg-white text-[#525252]`. Never red/green.

### Table
```
wrapper: overflow-hidden border border-[#0a0a0a] bg-white shadow-[2px_2px_0px_0px_#0a0a0a]
thead:   border-b border-[#0a0a0a] bg-[#fafafa] text-[11px] font-semibold tracking-widest uppercase text-[#737373]
tbody:   divide-y divide-[#e5e5e5] dark:divide-zinc-800
row:     hover:bg-[#fafafa]
```
Wrap with `overflow-x-auto`. Empty = `colSpan` sentence + dashed container variant.

### Badge
```
border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase
```
Map hues to meaning only, e.g.:
- neutral → `bg-white text-black`
- warning → `bg-[#fffbeb] text-[#92400e]` (amber)
- progress → `bg-[#f0fdfa] text-[#115e59]` (teal)
- success → `bg-black text-white` (inverted — the one that pops)
Dark: `*-950/30` + `*-300`.

### Inputs / Buttons / Chips
```
input:  w-full border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-2 text-sm outline-none focus:bg-white focus:shadow-[2px_2px_0px_0px_#0a0a0a]
label:  mb-1 block text-[11px] font-semibold tracking-widest uppercase text-[#737373]
button: border border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#525252] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none
chip:   border px-2 py-1 font-mono text-[11px] — active bg-black/text-white, inactive bg-white/text-[#525252]
```

### Charts
- Donut: `160px`, `r 70`, `stroke 22`, gap `6`, `rotate(-90)`, `strokeLinecap butt`, square container `border bg-[#fafafa]`, center label = absolute div.
- Line: `600×220`, grid `3 lines dashed 4 4`, line `2px square caps/miter`, fill `gradient 0.12→0`, hover = dashed vertical + `8×8` square dots + `%`-positioned tooltip `border bg-black text-white`.

### Notice / Empty
```
border border-[#0a0a0a] bg-white p-5 shadow-[4px_4px_0px_0px_#0a0a0a]
heading chip: border bg-black text-white px-2.5 py-1 text-xs font-semibold uppercase
inline code:  border bg-[#fafafa] px-1 py-0.5 font-mono text-xs
```

## 5. Replicate from Scratch

1. `npx create-next-app@latest --typescript --tailwind --eslint --app --src-dir` + `npm i lucide-react`
2. Paste tokens to `globals.css` (section 2).
3. Build shell (section 3) — lock viewport, add FOUC script.
4. Build Sidebar + Header.
5. Compose pages: stat row (4 cols) → chart + donut → preview tables (cap 5) → full tables.
6. Add `safeQuery` pattern for DB errors → notice card, never raw stack.
7. Audit: every `border-[#0a0a0a]` has `dark:border-zinc-700` companion; every interactive has `focus-visible`; dark mode reviewed.

## 6. Do / Don't

**Do:**
- Square corners, hard 1px borders, 2px/4px hard shadows.
- One accent only, used surgically.
- `150ms` transitions everywhere.
- Invert dark properly (`border-zinc-700`, `bg-zinc-900`, shadow flips to light).
- Sentences for empty states.
- `DM Sans` + `Geist Mono` (mono only for code).

**Don't:**
- No `rounded-xl/lg/full`, no `shadow-lg/md`, no `blur`/`backdrop-blur`.
- No extra accent colors.
- No `zinc-900/60` translucent, no gradients (except subtle chart fill).
- No page scroll — lock viewport.
- No red/green deltas — monochrome chips.
- No hex outside tokens/badge map.

## 7. Cheat Sheet

```
Card:       border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900
Card hover: hover:shadow-[4px_4px_0px_0px_#0a0a0a]
Button:     border border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[2px_2px_0px_0px_#525252] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none
Input:      border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-2 text-sm focus:bg-white focus:shadow-[2px_2px_0px_0px_#0a0a0a]
Badge:      border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase
Header:     border-b border-[#0a0a0a] pb-4 flex items-end justify-between
Thead:      border-b border-[#0a0a0a] bg-[#fafafa] text-[11px] tracking-widest uppercase text-[#737373]
```
