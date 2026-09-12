# SalesIterate Dashboard — UI Reference

A catalog of the current build's exact colors, type sizes, spacing, and component
anatomy for each route. Meant to be read alongside the source while deciding what
to change during a redesign.

---

## Design tokens

Zinc neutrals on a near-black ground, rose-600 as the single accent, four extra
hues reserved for status/category meaning only.

### Surfaces & text

| Token | Hex | Tailwind | Used on |
|---|---|---|---|
| Page background | `#09090b` | zinc-950 | `<body>`, `<main>` |
| Card surface | `#18181b` @ 60% | zinc-900/60 | every card |
| Border / divider | `#27272a` | zinc-800 | card & row borders |
| Scrollbar thumb | `#3f3f46` | zinc-700 | `::-webkit-scrollbar` |
| Primary text | `#fafafa` | zinc-50 | headings, stat values |
| Body text | `#f4f4f5` | zinc-100 | default body color |
| Secondary text | `#a1a1aa` | zinc-400 | nav items, table cells |
| Muted / meta | `#71717a` | zinc-500 | labels, timestamps |

### Accent — rose

| Token | Hex | Used on |
|---|---|---|
| Rose 600 | `#e11d48` | brand mark, active nav, buttons, "Replied" badge |
| Rose 400 | `#fb7185` | links, positive deltas, chart line |
| Rose 900 /40 | `#881337` | accent/error card border |
| Rose 950 /40 | `#4c0519` | promo & error card fill |

### Category / status hues — reserved, never used decoratively

| Hue | Fill (15%) | Text | Used on |
|---|---|---|---|
| Amber | `#d97706` | `#fbbf24` | Needs Redesign/Site Pitch statuses |
| Teal | `#0d9488` | `#2dd4bf` | In Sequence |
| Violet | `#7c3aed` | `#a78bfa` | Other / Unmatched |
| Sky | `#0ea5e9` | `#38bdf8` | GET method badge (API reference page) |
| Emerald | `#10b981` | `#34d399` | POST method badge |

The four donut/status hues (amber, teal, rose, violet) were run through a
CVD-safety validator (adjacent- and all-pair contrast) before being locked in —
swapping any of them during a redesign should be re-checked the same way, not
eyeballed.

### Type scale

| Style | Size / weight / color | Used for |
|---|---|---|
| `text-2xl` · 650 · zinc-50 | 24px | Page title / stat value |
| `text-base` · 650 · zinc-100 | 16px | Card heading |
| `text-sm` · 500 · zinc-100 | 14px | Body / table cell |
| `text-xs` · 500 · zinc-500 | 12px | Meta, timestamps, labels |
| 11px · 600 · uppercase · tracking-wider · zinc-500 | 11px | Sidebar section label |

Font stack: **Geist Sans** (UI text) / **Geist Mono** (code, hex values,
endpoint paths), loaded via `next/font/google`.

### Radius, border, spacing

| Token | Value | Used on |
|---|---|---|
| Card radius | `rounded-xl` — 12px | every card, table wrapper |
| Control radius | `rounded-lg` — 8px | nav items, icon buttons, code chips |
| Pill radius | `rounded-full` | status badges, notification dot |
| Border weight | 1px, zinc-800 | universal — no shadows except the chart tooltip |
| Card padding | `p-5` (20px) · `p-4` (16px) on stat cards | content cards vs. compact stat cards |
| Grid gap | `gap-4` (16px) / `gap-6` (24px) | stat grids vs. section stacks |
| Icons | lucide-react, 16–20px, stroke 1.5–2.25 | nav, topbar, table cells |

---

## Shell & navigation

Fixed on every route: a 264px sidebar and a 64px topbar frame the scrollable
content area.

### Sidebar — 264px (`w-64`), hidden below the `lg` breakpoint

| Element | Detail |
|---|---|
| Container | 264px fixed width, zinc-950 bg, right border zinc-800, 20px/16px padding |
| Brand mark | 32px rose-600 square, 8px radius, white icon |
| Section label | "Pipeline" / "Developer" — 11px uppercase zinc-500, tracking-wider |
| Nav item | full-width row, 8px radius, 16px icon + label, 8px/10px padding |
| Active state | solid rose-600 fill, white text/icon — the only solid-fill state in the whole UI |
| Inactive state | zinc-400 text → zinc-900 bg / zinc-100 text on hover |
| Footer | top border, "Help Centre" link, zinc-500 |

Nav groups:
- **Pipeline** — Overview (`/`), Leads (`/leads`), Pending Queue (`/pending`), Inbox (`/inbox`)
- **Developer** — API Reference (`/api-reference`)

### Topbar — 64px (`h-16`)

| Element | Detail |
|---|---|
| Breadcrumb | "Dashboards › [Page]" — zinc-500, current page zinc-100/medium |
| Theme icon | Moon icon, decorative only (no toggle wired up) |
| Refresh icon | calls `router.refresh()` |
| Bell icon | links to `/inbox`; rose-600 count badge shows leads with `status = REPLIED` |
| Globe icon | links to `/api-reference` |
| Icon button | 36px square (`size-9`), 8px radius, zinc-400 → zinc-900 bg on hover |

---

## Page: Overview (`/`)

The summary screen — four stat cards, a pipeline breakdown, a trend chart, then
recent activity. Everything above the fold is a number or a shape; detail lives
one click away.

**1. Stat row** — 4-up grid (2-up on mobile): Total leads, Pending outreach,
Reply rate, New replies (7d). Each card: zinc-900/60 fill, zinc-800 border,
12px radius, 16px padding. Label (13px zinc-400) → value (22px/650 zinc-50) →
delta row (12px, rose-400 up-arrow / zinc-500 flat — never red; no "bad" state
is coded into this row).

**2. Lead Pipeline card + side column** — 3-col grid, pipeline card spans 2:
- Donut chart: SVG, 200×200 viewBox, r=70, 24px stroke, 6px gap between
  segments, round line-caps, rotated -90° so the first segment starts at
  12 o'clock. Center label is an absolutely-positioned div, not SVG text.
  Buckets: Needs Pitch (amber), In Sequence (teal), Replied (rose), Other (violet).
- Legend: color dot + label + count, right of the donut.
- Side column: a plain stat card ("Emails sent (7d)"), then the **one**
  gradient-fill card in the whole app (rose-950/40 → zinc-900/60, diagonal) —
  reserved for the "n8n Automation" promo callout linking to API Reference.

**3. Outreach volume** — 14-day area chart, full width. 600×200 viewBox, 8px
side padding / 16px top / 24px bottom padding, 3 hairline gridlines at
25/50/75%, 2px rose line with rounded joins, matching gradient fill fading to
transparent. Client component: mousemove finds the nearest data point, draws a
dashed crosshair + filled dot + a floating tooltip positioned by percentage
(stays put on resize).

**4. Recent leads (table, 2-col span) + Recent replies (list, 1-col)** — both
cap at 5 rows, both link out ("View all" → `/leads`, "Inbox" → `/inbox`). Empty
states are written sentences ("No leads yet — waiting on the scraper
automation"), not blank tables.

---

## Page: Leads (`/leads`)

One dense table, every lead, newest first. No filters or pagination yet — the
whole result set renders per request.

| Column | Detail |
|---|---|
| Business | links to `/leads/[id]`; source shown as an 11px zinc-500 subline |
| Contact | globe icon if `has_website`, phone-off icon if not; falls back phone → email → "—" |
| Audit score | plain number or "—" |
| Status | status badge |
| Stage | plain number |
| Next outreach | date or "—" |
| Created | date |

Row hover tints the whole row zinc-900. Header row is 11px zinc-500 with a
zinc-800 bottom border. Empty state names the exact endpoint that populates
the page (`POST /api/leads`).

---

## Page: Lead detail (`/leads/[id]`)

Two-thirds detail panel, one-third reply history — a back link and a status
badge sit above both.

- **Header**: back-to-leads link, business name + lead ID (mono, zinc-500), status badge.
- **Detail panel** (2/3 width): field grid — Phone, Email, Website, Audit
  score, Source, Sequence stage, Paused, Sent from, Last contacted, Next
  outreach, Created. 2-col (mobile) → 3-col (sm+) grid, label 12px zinc-500
  over value 14px zinc-100.
  - **Audit breakdown**: each JSON key from the audit payload gets its own
    zinc-950 tile, 2/4-col grid.
  - **Last email sent**: subject + full body, pre-wrapped.
- **Reply history panel** (1/3 width): timestamp, subject, 3-line-clamp body,
  per reply, newest first.
- Website link is rose-400 text, opens in a new tab.
- Unknown lead id calls Next's `notFound()` → real 404.

---

## Page: Pending queue (`/pending`)

Exactly what `GET /api/leads/pending` returns — not replied, not paused,
`next_outreach_at` null or already past. Sorted soonest-due first; nulls
(brand-new leads) sort to the front.

| Column | Detail |
|---|---|
| Business | links to `/leads/[id]` |
| Status | status badge |
| Stage | plain number |
| Last contacted | timestamp or "Never" |
| Due since | timestamp or "New lead" |

Same table anatomy as Leads, narrower column set. Page subtitle names the
endpoint it mirrors, so the queue's logic is legible from the UI itself.

---

## Page: Inbox (`/inbox`)

Reply feed, not a table — each reply is a full card since the body text is the
point.

- **Header row**: business name (links to the lead if matched) + sender email
  on the left; timestamp on the right.
- **Unmatched state**: a violet "Unmatched" pill replaces the lead link when
  no lead record matches the sender.
- **Body**: subject in bold, full reply body pre-wrapped — no truncation
  (unlike the Overview preview list).

---

## Page: API reference (`/api-reference`)

The only static page — living documentation for the 4 public endpoints n8n
calls, each with a method badge, a 3-column "who calls it / when it runs /
goal" strip, and real request/response JSON.

- Method badge colors are an HTTP convention, deliberately separate from the
  app's status-hue system: **sky** = GET, **emerald** = POST, **amber** = PATCH.
- Each endpoint card: method + path header, the 3-column strip, then
  request/response JSON in mono, zinc-950 background.
- Endpoints documented: `POST /api/leads`, `GET /api/leads/pending`,
  `PATCH /api/leads/:id`, `POST /api/inbox/reply`.

---

## Shared components

### Status badge — every value it's given

| Status | Style |
|---|---|
| `NEW` | zinc-800 fill / zinc-300 text |
| `NEEDS_REDESIGN_PITCH` | amber-500/15 fill / amber-400 text |
| `NEEDS_SITE_PITCH` | amber-500/15 fill / amber-400 text |
| `IN_SEQUENCE` | teal-500/15 fill / teal-400 text |
| `REPLIED` | rose-600/20 fill / rose-400 text |
| `UNMATCHED` | violet-500/15 fill / violet-400 text |

Pill shape, 999px radius, 5px/11px padding, 12px/500 label. Fill is always the
hue at 15% opacity over the card, text is the 400-step of that hue — the one
exception is `REPLIED`, which borrows the brand rose at 20%/rose-400 rather
than a separate "success green," since a reply *is* the product's success
state.

### Database-down notice

Shown in place of a stack trace whenever a page-level Prisma query fails
(e.g. the connection string isn't set yet):

- rose-900/50 border, rose-950/20 fill, 12px radius, 20px padding.
- Heading: "Can't reach the database" — rose-400, 14px/600.
- Body copy tells the user exactly what to do: set `DATABASE_URL` in `.env`,
  then run `npx prisma migrate dev`.
- The raw driver error is shown verbatim in a mono chip, for copy-paste into
  an issue or a support message.
