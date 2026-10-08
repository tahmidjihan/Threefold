# AGENTS.md — Teacup Leadgen UK (Free, Dockerized)

This repo is the **UK dental/small-biz lead-gen pipeline** — 100% free, no Google Places API, no paid enrichment.
Targets **UK only** (`TARGET_AREAS` like `London, UK` via Nominatim + Overpass).

## Stack
- **Discovery:** OSM Overpass API (`amenity=dentist`, `healthcare=dentist`, plus broader `shop=hairdresser/beauty` etc.) → backfill missing websites via DuckDuckGo `ddgs` (free, no key, handles CAPTCHAs).
- **Diagnosis:** Wayback CDX + RDAP (free, unlimited) + site crawl → `audit_score 0-100` (higher = staler).
- **Email:** site crawl (`/` + `/contact` + `/about`) regex + `[at]/[dot]` deobfuscation.
- **Storage:** Postgres (docker-compose `db` or Neon free tier via `DATABASE_URL`). Schema `sql/schema.sql`. Optionally mirrors into SalesIterate's shared DB via `SALESITERATE_DATABASE_URL`.
- **Runtime:** Docker + docker-compose (primary), GitHub Actions builds same image.
- **Outreach:** SalesIterate (`../SalesIterate`) — `sync.py` inserts into its `leads` table (`status=NEW`).

## Commands
```bash
cp .env.example .env  # set TARGET_AREAS, DATABASE_URL
docker compose up --build db -d
docker compose run --rm app                    # one run
docker compose --profile scheduler up scheduler # daily loop inside docker
# local without docker:
pip install -r requirements.txt
psql $DATABASE_URL -f sql/schema.sql
python -m pipeline.run_daily
```

## Structure
```
pipeline/
  discover.py   # OSM + DDG backfill -> leads
  diagnose.py   # Wayback/RDAP/tech -> audit_score, qualified
  find_email.py # site crawl -> email
  sync.py       # exports/*.csv/json + SalesIterate sync
  run_daily.py  # 1→4 orchestrator
```

## Opencode AI usage
- When AI help needed, use skill `.opencode/skills/leadgen/SKILL.md` — it knows free-only constraints (no Google keys) and UK Overpass/Nominatim/DDG flow.
- Agents: `build` (default) for pipeline changes, `plan` for design.

## Rules
- Never add paid APIs or API keys. Keep `ddgs`, `requests`, `beautifulsoup4`, `lxml` only.
- Polite crawling: `REQUEST_DELAY_SECONDS=1.0`, UA `teacup-leadgen-uk/1.0`.
- Broader ICP: `MIN_AUDIT_SCORE=30`, `CHAIN_BLOCKLIST` filters corporates, no rating gate (OSM has none).
- Respect OSM/Nominatim usage policies (1 req/s, attribution).
