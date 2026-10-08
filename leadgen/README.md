# Teacup Leadgen UK — Free, Dockerized, No API Keys

UK-only dental & small-biz lead pipeline. Finds businesses with stale/missing websites via **free open data only** and syncs to **SalesIterate**. No Google Places, no Hunter, no paid enrichment.

## What it does (4 stages)
1. **Discover** `pipeline/discover.py` — geocode `TARGET_AREAS` via **Nominatim** (free, 1 req/s) → query **OSM Overpass** for `amenity=dentist`, `healthcare=dentist` + broader `shop=hairdresser/beauty` etc. → backfill missing `website` via **DuckDuckGo `ddgs`** (free, no key, handles CAPTCHAs).
2. **Diagnose** `pipeline/diagnose.py` — **Wayback CDX** + **RDAP** + site crawl → `audit_score 0-100` (higher = weaker/older site). No rating gate; broader ICP qualifies at `MIN_AUDIT_SCORE=30`, chain blocklist filters corporates.
3. **Find email** `pipeline/find_email.py` — crawl `/` + `/contact` + `/about`, regex + `[at]/[dot]` deobfuscation, filter js/css false-positives.
4. **Sync** `pipeline/sync.py` — write `exports/leads_<date>.csv/json` + `manual_check` + optionally `INSERT` directly into SalesIterate's `leads` table (`status=NEW`) if `SALESITERATE_DATABASE_URL` set.

Data is fully free: OSM (ODbL), Nominatim, Overpass, Wayback, RDAP, `ddgs`, `requests`/`beautifulsoup4`.

## Quick start (Docker — recommended)

```bash
cp .env.example .env  # edit TARGET_AREAS="London, UK" or "Manchester, UK,Birmingham, UK"

# one-off run
docker compose up --build db -d
docker compose run --rm app

# daily loop inside docker (alternative to GitHub Actions)
docker compose --profile scheduler up scheduler

# inspect
docker compose exec db psql -U leadgen -c "select name, audit_score, website, email from leads where qualified order by audit_score desc limit 10"
ls exports/
```

## Local without Docker

```bash
pip install -r requirements.txt
# Postgres: use docker db above or Neon free tier
psql $DATABASE_URL -f sql/schema.sql
python -m pipeline.run_daily
```

## Config (`.env`)

| Var | Default | Notes |
|-----|---------|-------|
| `DATABASE_URL` | `postgresql://leadgen:leadgen@db:5432/leadgen` | Local compose or Neon free tier |
| `SALESITERATE_DATABASE_URL` | _(empty)_ | Set to SalesIterate's `DATABASE_URL` to auto-insert into its `leads` table |
| `TARGET_AREAS` | `London, UK` | Comma-separated, geocoded via Nominatim |
| `TARGET_TAGS` | `amenity=dentist,healthcare=dentist,shop=beauty,shop=hairdresser,amenity=cafe` | OSM tags to hunt |
| `MAX_LEADS_PER_AREA` | `80` | Per-area Overpass cap |
| `MIN_AUDIT_SCORE` | `30` | Qualify threshold |

## GitHub Actions

Workflow `.github/workflows/daily-pipeline.yml` builds the same Docker image and runs it on a daily cron (08:00 UTC). No Python setup action needed. Set repo Secrets: `DATABASE_URL`, `SALESITERATE_DATABASE_URL` and Vars: `TARGET_AREAS`.

## Storage

`sql/schema.sql` — single `leads` table with `audit_score`, `audit_breakdown` (jsonb), `wayback_last_snapshot`, `domain_created_at`, deduped on `(osm_id, osm_type)`. Works on both local postgres and Neon.

## Opencode AI

- `AGENTS.md` — project rules for AI
- `.opencode/skills/leadgen/SKILL.md` — free-only UK flow (Overpass/Nominatim/DDG), no Google keys
- `opencode.json` points to `AGENTS.md` + skills path

## Rules

- Never add paid APIs or API keys. Stack is `ddgs`, `requests`, `beautifulsoup4`, `lxml`, `psycopg2-binary`, `python-dotenv` only.
- Polite: `REQUEST_DELAY_SECONDS=1.0`, UA `teacup-leadgen-uk/1.0`, respect OSM/Nominatim 1 req/s.
- UK only. Cite Overpass/Nominatim usage policies.
