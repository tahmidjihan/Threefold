# Threefold — Unified Platform

UK-targeted, free-stack monorepo: lead generation (OSM + DDG + Wayback/RDAP) +
management dashboard (Next.js + Prisma) + SMTP outbound (planned) + shared backend (planned).
Postgres is **external managed hosting** (e.g. Neon) — nothing runs locally except the apps.

```
Threefold/
├── .env.example      # Centralized env — single source of truth (copy to .env)
├── install.sh        # Dependency setup: node + python check, npm ci, venv, prisma
├── run.sh            # Entrypoint: ./run.sh {dashboard|backend|leadgen|all|outbound|ports}
├── package.json      # Root workspace shortcuts (npm run dev:dashboard …)
├── leadgen/          # UK free lead generator (Python worker — no port, cron-style)
├── dashboard/        # Management UI (Next.js + Prisma) → :3007
├── outbound/         # SMTP prospector worker (placeholder — no port, via backend)
├── backend/          # Shared API (placeholder) → :5007
├── CHANGES.md        # Reorg + delta log
└── README.md
```

## Quickstart

```bash
cp .env.example .env   # set DATABASE_URL (managed Postgres, e.g. Neon)
./run.sh up            # one command: install deps if needed, run leadgen, start dashboard
```

Or run pieces individually:

```bash
./install.sh           # install dependencies for every service
./run.sh leadgen       # run one pipeline pass (worker, no port)
./run.sh dashboard     # start UI → http://localhost:3007
./run.sh all           # leadgen → dashboard
./run.sh ports         # show the port map
```

Per-folder `.env` files (`leadgen/.env`, `dashboard/.env`) are **legacy fallbacks**.
Root `.env` wins when you run through `./run.sh` (it exports root env into the shell).
Direct `python`/`npm` runs use the nearest `.env`, so existing local secrets still work.
New config goes in root `.env`.

## Ports

Only the web services need ports — workers run and exit.

| Service | Port | Notes |
|---|---:|---|
| dashboard (Next.js) | **3007** | avoids common 3000/3001/5173/8080 conflicts |
| backend (reserved) | **5007** | reserved for the future shared API |
| leadgen | — | CLI worker (cron-style), no listener |
| outbound | — | worker script, planned to be managed via backend |

Override with `FRONTEND_PORT` / `BACKEND_PORT` in root `.env` (`run.sh` honors them).

## Environment

All configuration lives in root `.env` (see `.env.example`):

- `DATABASE_URL` — external managed Postgres (Neon etc.), shared by dashboard + leadgen.
- `SALESITERATE_DATABASE_URL` — sync target (usually same as `DATABASE_URL`); when set,
  the dashboard is populated with leads; when blank, exports are CSV-only.
- `TARGET_AREAS`, `TARGET_TAGS`, `MAX_LEADS_*`, `MIN_AUDIT_SCORE`, … — leadgen tuning.
- `SMTP_*` — outbound placeholders.

## How it connects

- One external DB for everything — no local Postgres container required.
- Dashboard reads `DATABASE_URL` (shell env from `run.sh` takes precedence over `dashboard/.env`).
- Leadgen sync (`leadgen/pipeline/sync.py`) maps `leadgen.leads` → dashboard `leads`
  (`business_name`, `auditScore`, `status=NEW`) and writes `leadgen/exports/*.csv`.

## Status

- **leadgen**: active Python pipeline (discover → diagnose → find email → sync).
- **dashboard**: active Next.js + Prisma management UI.
- **backend / outbound**: placeholders, not built yet (see their READMEs).

## Notes

- See `CHANGES.md` for the reorg/delta log.
- Root repo tracks the full monorepo; `leadgen/` is maintained in-tree (no nested git repo).
