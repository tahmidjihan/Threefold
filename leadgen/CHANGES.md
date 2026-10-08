# Threefold — Changes Log

Log of every structural and code delta so you can see what moved vs what stayed.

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
