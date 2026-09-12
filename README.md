# Threefold — Unified Platform

UK-targeted, free-stack monorepo: lead generation (OSM + DDG + Wayback/RDAP) +
management dashboard (Next.js + Prisma) + SMTP outbound (planned) + shared backend (planned).
Postgres is **external managed hosting** (e.g. Neon) — nothing runs locally except the two apps.

```
Threefold/
├── .env.example      # CENTRALIZED env — single source of truth (copy to .env)
├── install.sh        # dependency script: node + python check, npm ci, venv, prisma
├── run.sh            # run script: ./run.sh {dashboard|backend|leadgen|all|outbound|ports}
├── package.json      # root workspace shortcuts (npm run dev:dashboard …)
├── leadgen/          # UK free lead generator (Python worker — no port, like cron)
├── dashboard/        # management UI (Next.js + Prisma) → :3007
├── outbound/         # SMTP prospector worker (placeholder — no port, via backend)
├── backend/          # shared API (placeholder) → :5007
├── CHANGES.md        # reorg + delta log
└── README.md         # this file
```

## Quickstart

```bash
cp .env.example .env   # or let install.sh do it; set DATABASE_URL
./install.sh           # dependencies for every service
./run.sh leadgen       # one pipeline run (worker, no port)
./run.sh dashboard     # UI → http://localhost:3007
./run.sh all           # leadgen → dashboard
./run.sh ports         # show the port map
```

Per-folder `.env` files (`leadgen/.env`, `dashboard/.env`) are **legacy fallbacks**.
Root `.env` wins whenever you go through `./run.sh` (it exports root into the
shell, and shell beats files). Direct `python`/`npm` runs use the nearest
`.env` — so existing local secrets keep working untouched. New config goes in
root `.env` only.

## Ports (just two — workers need none)

| Service | Port | Why it's safe | Lore |
|---|---|---|---|
| dashboard (Next.js) | **3007** | dodges 3000/3001/5173/8080 | Bond. Shaken, not stirred. |
| backend (reserved) | **5007** | dodges Flask 5000, Django 8000, 8080 | Bond's backend. Licensed to serve JSON. |

`leadgen` and `outbound` are **worker scripts, not servers** — they run and exit
(cron/CLI style), so they listen on nothing and need no ports. Outbound will be
managed through the backend when built. Override ports in root `.env`
(`FRONTEND_PORT`, `BACKEND_PORT`) — `run.sh` honors them.

## Env (centralized)

All in root `.env` (see `.env.example`):

- `DATABASE_URL` — the external managed DB (Neon etc.). Shared by dashboard + leadgen.
- `SALESITERATE_DATABASE_URL` — sync target, normally the SAME value; set it and the
  dashboard lights up with leads, blank = CSV exports only.
- `TARGET_AREAS`, `TARGET_TAGS`, `MAX_LEADS_*`, `MIN_AUDIT_SCORE`, … — pipeline tuning.
- `SMTP_*` — outbound placeholders.

## Connections

- One external DB for everything — no `db` container, no local postgres.
- Dashboard reads `DATABASE_URL` (shell env from `run.sh` beats `dashboard/.env`).
- Sync: `leadgen/pipeline/sync.py` maps `leadgen.leads` → dashboard `leads`
  (`business_name`, `auditScore`, `status=NEW`) + writes `leadgen/exports/*.csv`.

## Log / history

- See `CHANGES.md` for reorg + delta log.
- `leadgen/.git` tracks `https://github.com/tahmidjihan/teacup-leadgen.git` (history preserved).
- Root `Threefold/` is not yet a git repo — `git init` here when you want the monorepo
  (suggested: keep `leadgen/.env`/history, add root `.git` with `leadgen/` excluded or
  migrated via `git subtree`).
# Threefold
