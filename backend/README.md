# Backend — Shared Services

Placeholder for shared backend across `leadgen` / `dashboard` / `outbound`.

**Not built yet — per your note, focus stays on `leadgen` for now.**

## Planned responsibilities
- Single Postgres (Neon `ep-cold-flower...` or local `leadgen` Docker `db`) if you want one DB for all three sides
- Shared auth, Prisma extensions, or API gateway

## Current reality
- `leadgen` has its own Docker Postgres `leadgen:leadgen@db:5432/leadgen` (`leadgen/docker-compose.yml`)
- `dashboard` has Neon `dashboard/.env` `DATABASE_URL`
- `outbound` will reuse dashboard DB via `SALESITERATE_DATABASE_URL`

## Placeholder structure
```
backend/
├── src/
├── prisma/  # if you extract shared schema
└── README.md
```

## Next
- Decide if `backend/` becomes the monorepo root `docker-compose.yml` that runs `db` + `leadgen/app` + `dashboard` + `outbound` together, or stays empty.

See `../CHANGES.md` for reorg log.
