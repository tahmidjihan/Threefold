# Threefold — Changes Log

Log of every structural and code delta so you can see what moved vs what stayed.

## 2026-09-07 — Dashboard remade: leads managed in-app, outbound demo, no n8n

### What changed (dashboard)
- **Removed all n8n references** — `Overview` promo card, `API Reference` "who calls it" copy, inbox comment. The dashboard is now the single place leads are managed.
- **New `OutboundMessage` model** (`prisma/schema.prisma`, Led `outbound` relation, `demo` + `status` + `sequenceStage` fields). Migration `20260907000000_add_outbound_messages` written and **applied to Neon** (`prisma migrate deploy`). New routes `GET/POST /api/outbound`, `POST /api/outbound/demo`.
- **New `/outbound` page** — full outbound log (business, email, subject, stage, status, sent-at) with a "Seed demo data" button that generates clearly-marked `demo=true` messages + a few demo replies from collected leads. Outbound = demo for now; inbound (`/inbox`, `POST /api/inbox/reply`) is real.
- **Overview remade** — stat row is now Leads Collected / Emails Found / Outbounded / Reply Rate; new **"Collected vs outbounded" dual-line chart** (leads `created_at` vs outbound `sent_at`, last 14 days); donut moved to side column; recent outbound strip added (3-col activity row).
- **New components** — `DualLineChart` (collected vs outbound), `OutboundStatusBadge`, `SeedDemoButton`; deleted unused `AreaChart`. Added `src/lib/outbound.ts` (status labels + deterministic demo generator) and `serializeOutboundMessage`.
- **Nav** — sidebar + topbar + mobile nav now include `Outbound`.

### What did NOT change
- `leadgen/` untouched; `Lead`/`Reply` schema and existing API routes behave as before. Inbound reply flow is unchanged and still real.

### How to verify
```bash
cd dashboard && npm run build && npm run lint   # clean
cd dashboard && npm run dev
# open /outbound → click "Seed demo data" → rows marked Demo appear; /inbox shows demo+real replies; / shows dual-line chart
curl -X POST localhost:3000/api/outbound/demo
```

## 2026-09-03 — Reorg to Threefold monorepo-folder structure

### What changed (file moves)
- **Created `Threefold/` parent** at `/home/tahmidjihan/Documents/Folders/WEBSITE/Threefold/`
- **Moved** `WEBSITE/Leadgen/*` → `Threefold/leadgen/*` (including `.git`, `.github`, `.opencode`, `pipeline/`, `sql/`, `exports/`, `Dockerfile`, `docker-compose.yml`, `AGENTS.md`, `opencode.json`). `leadgen/.git` still points to `https://github.com/tahmidjihan/teacup-leadgen.git` — history preserved (`d60a94b`, `43973f7`). `git status` clean at move time.
- **Moved** `WEBSITE/SalesIterate/*` → `Threefold/dashboard/*` (all `src/`, `prisma/`, `package.json`, `.env`, `.next`, `node_modules`). `dashboard` had **no git** before move — still no git after move.
- **Created placeholders:** `Threefold/backend/` and `Threefold/outbound/` (empty dirs with README.md).
- **Added root docs:** `Threefold/README.md` (overview + run commands + DB wiring) and this `Threefold/CHANGES.md`.

### What did NOT change (code preserved)
- **Leadgen pipeline code unchanged in this reorg commit** — `leadgen/pipeline/discover.py`, `diagnose.py`, `find_email.py`, `sync.py`, `run_daily.py`, `config.py`, `db.py`, `sql/schema.sql`, `requirements.txt`, `Dockerfile`, `docker-compose.yml` all **identical** to commit `43973f7` (UK free fix: semicolon `TARGET_AREAS`, Overpass 504/429 resilience, DDG cap 12).
- **Dashboard code unchanged** — `dashboard/prisma/schema.prisma`, `dashboard/src/app/leads/page.tsx`, `dashboard/src/app/api/leads/route.ts`, `dashboard/src/lib/prisma.ts` identical to pre-move. No schema migration run.
- **.env values untouched** — `leadgen/.env.example` and `dashboard/.env` (Neon placeholder) copied as-is. No `leadgen/.env` file exists (gitignored), so no secrets moved.
- **Docker volumes** — `leadgen/pgdata` volume name unchanged (`leadgen_pgdata` still at Docker level), but `docker compose` now must be run from `Threefold/leadgen`, not `WEBSITE/Leadgen`.

### Previous deltas (pre-reorg, already committed in leadgen/.git)
- `d60a94b` 2026-09-02 — Rebuild UK free lead-gen: OSM+Nominatim+DDG, Wayback/RDAP, dockerized, SalesIterate sync, no API keys. Deleted `PLAN.md`, `OUTREACH_PLAN.md`, `pipeline/{ingest,draw_batch,enrich_places,filter,export}.py`; added `discover.py`, `diagnose.py`, `sync.py`, `Dockerfile`, `docker-compose.yml`, `opencode.json`, `AGENTS.md`.
- `43973f7` 2026-09-03 — Fix UK discover: `TARGET_AREAS` `;` split, Overpass grouped `around:15000` + 429 backoff, DDG thread timeout 12s + cap 12. Tested London 80 leads, Birmingham 45.

### How to verify
```bash
ls Threefold/leadgen/.git # should exist, remote origin teacup-leadgen
ls Threefold/dashboard/src/app/leads/page.tsx # dashboard file
cat Threefold/leadgen/pipeline/config.py | grep TARGET_AREAS
git -C Threefold/leadgen log --oneline -3
git -C Threefold/leadgen status # should be clean unless you edit
```

### Next steps (not done yet per your "focus on leadgen" note)
- [ ] `outbound/` SMTP prospector — design and implement (needs `dashboard/leads` `NEW` → send via SMTP, update `sequenceStage`).
- [ ] `backend/` shared services — decide if it hosts a shared Postgres or API gateway, or stays empty.
- [ ] Decide git strategy: keep `leadgen/.git` separate + init `dashboard` git + optional root `Threefold/.git` monorepo, or keep folder-only.

### Rollback
To undo reorg: `mv Threefold/leadgen ../Leadgen && mv Threefold/dashboard ../SalesIterate && rmdir Threefold` — git history stays with `leadgen`.
