"""
Sync/export — writes local CSV/JSON + optionally inserts into SalesIterate's shared Postgres.

Local DB is always `DATABASE_URL` (docker-compose or Neon free tier).
SalesIterate DB is `SALESITERATE_DATABASE_URL` if set (can be same as DATABASE_URL).
SalesIterate schema: prisma/schema.prisma Leads table with id,businessName,phoneNumber,email,websiteUrl,hasWebsite,auditScore,auditBreakdown,source,status.
We insert with status='NEW' and have_salesiterate = true when that DB reachable.
"""
import os
import json
import csv
import uuid
from datetime import datetime
from pathlib import Path
import psycopg2
import psycopg2.extras
from pipeline.config import EXPORT_DIR, LEAD_SOURCE, SALESITERATE_DATABASE_URL, DATABASE_URL
from pipeline.db import get_cursor

def export_today():
    Path(EXPORT_DIR).mkdir(parents=True, exist_ok=True)
    ts = datetime.utcnow().strftime("%Y-%m-%d")
    with get_cursor() as cur:
        cur.execute("""
            select id, name, address, city, postcode, country, phone, website, website_source,
                   lat, lon, category, audit_score, audit_breakdown, email, email_source, qualified
            from leads where qualified=true order by audit_score desc
        """)
        rows = cur.fetchall()
    # CSV
    csv_path = Path(EXPORT_DIR) / f"leads_{ts}.csv"
    json_path = Path(EXPORT_DIR) / f"leads_{ts}.json"
    manual_path = Path(EXPORT_DIR) / f"manual_check_{ts}.csv"

    fieldnames = ["id","name","address","city","postcode","phone","website","website_source","audit_score","email","category","lat","lon"]
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k) for k in fieldnames})

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(rows, f, indent=2, default=str)

    # manual check = qualified but no website or no email
    with get_cursor() as cur:
        cur.execute("select name, address, city, postcode, phone, website, audit_score from leads where qualified=true and (website is null or email is null) order by audit_score desc")
        manual = cur.fetchall()
    with open(manual_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["name","address","city","postcode","phone","website","audit_score"])
        w.writeheader()
        for r in manual:
            w.writerow(r)

    print(f"Exported {len(rows)} leads -> {csv_path}, {json_path}")
    print(f"Manual check {len(manual)} -> {manual_path}")

    # Sync to SalesIterate if configured
    if SALESITERATE_DATABASE_URL:
        synced = sync_to_salesiterate(rows)
        print(f"Synced {synced} to SalesIterate")
    else:
        # also auto-sync if DATABASE_URL points to SalesIterate's DB (detect by table exists)
        try:
            with get_cursor() as cur:
                cur.execute("select 1 from leads limit 1")
            # try self-sync path: if local leads table has salesiterate shape (we detect by checking for business_name column via information_schema)
            # we skip auto-sync to avoid double-write confusion; user should set SALESITERATE_DATABASE_URL explicitly
        except Exception:
            pass
        print("SALESITERATE_DATABASE_URL not set — skipping SalesIterate sync (exports only). Set it to auto-insert into SalesIterate).")

    return csv_path, json_path

def sync_to_salesiterate(rows: list[dict]) -> int:
    """Insert into SalesIterate's `leads` table. Idempotent on businessName+postcode or id."""
    if not rows or not SALESITERATE_DATABASE_URL:
        return 0
    synced=0
    for r in rows:
        bid = str(uuid.uuid4())
        # avoid dup: check by lower(name) + postcode if the target table has postcode, else name only
        try:
            with psycopg2.connect(SALESITERATE_DATABASE_URL) as conn:
                with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
                    cur.execute(
                        "select column_name from information_schema.columns where table_name='leads' and table_schema=current_schema() and column_name='postcode'"
                    )
                    has_postcode = cur.fetchone() is not None
                    if has_postcode:
                        cur.execute("select id from leads where lower(business_name)=lower(%s) and coalesce(postcode,'')=coalesce(%s,'')", (r["name"], r.get("postcode") or ""))
                    else:
                        cur.execute("select id from leads where lower(business_name)=lower(%s)", (r["name"],))
                    if cur.fetchone():
                        continue
                    # SalesIterate Lead fields: id, businessName, phoneNumber, email, websiteUrl, hasWebsite, auditScore, auditBreakdown, source, status
                    cur.execute("""
                        insert into leads (id, business_name, phone_number, email, website_url, has_website, audit_score, audit_breakdown, source, status, created_at, updated_at)
                        values (%(id)s, %(bn)s, %(phone)s, %(email)s, %(url)s, %(has)s, %(score)s, %(br)s::jsonb, %(src)s, 'NEW', now(), now())
                    """, {
                        "id": bid,
                        "bn": r["name"],
                        "phone": r.get("phone"),
                        "email": r.get("email"),
                        "url": r.get("website"),
                        "has": bool(r.get("website")),
                        "score": r.get("audit_score"),
                        "br": json.dumps(r.get("audit_breakdown") or {}),
                        "src": LEAD_SOURCE,
                    })
                    conn.commit()
                    synced+=1
        except Exception as e:
            print(f"SalesIterate sync failed for {r['name']}: {e}")
            continue
    return synced

if __name__ == "__main__":
    export_today()
