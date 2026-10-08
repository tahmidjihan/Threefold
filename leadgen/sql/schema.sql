-- UK free lead-gen schema — works on Postgres (local docker-compose or Neon free tier)
-- Also compatible with SalesIterate's shared DB (adds columns if missing). Run: psql $DATABASE_URL -f sql/schema.sql

create table if not exists leads (
    id serial primary key,
    osm_id text,
    osm_type text,            -- node | way | relation
    name text not null,
    address text,
    city text,
    postcode text,
    country text default 'GB',
    phone text,
    website text,
    website_source text,      -- 'osm' | 'ddg' | null
    lat double precision,
    lon double precision,
    category text,            -- raw OSM tag e.g. amenity=dentist

    -- diagnosis / scoring (filled by diagnose.py)
    audit_score integer,       -- 0-100 higher = staler/weaker site = better prospect
    audit_breakdown jsonb,
    domain_created_at date,
    wayback_last_snapshot date,
    http_status integer,

    -- email (filled by find_email.py)
    email text,
    email_source text,         -- 'site_scrape' | null

    qualified boolean,
    disqualify_reason text,

    source text default 'uk-osm-ddg-free',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_leads_qualified on leads (qualified) where qualified = true;
create index if not exists idx_leads_email on leads (email) where email is not null;
create unique index if not exists idx_leads_osm_unique on leads (osm_id, osm_type) where osm_id is not null;
create index if not exists idx_leads_city on leads (city);
create index if not exists idx_leads_postcode on leads (postcode);

-- keep updated_at fresh
create or replace function set_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end; $$ language plpgsql;
drop trigger if exists trg_leads_updated_at on leads;
create trigger trg_leads_updated_at before update on leads for each row execute function set_updated_at();
