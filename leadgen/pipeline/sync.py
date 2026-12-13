"""
Sync/export — writes local CSV/JSON from the leadgen staging DB (single DATABASE_URL).
"""
import json
import csv
from datetime import datetime, timezone
from pathlib import Path
from pipeline.config import EXPORT_DIR, LEAD_SOURCE
from pipeline.db import get_cursor


def export_today():
    Path(EXPORT_DIR).mkdir(parents=True, exist_ok=True)
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    with get_cursor() as cur:
        cur.execute(
            """
            select id, name, address, city, postcode, country, phone, website, website_source,
                   lat, lon, category, audit_score, audit_breakdown, email, email_source, qualified
            from leads where qualified=true order by audit_score desc
        """
        )
        rows = cur.fetchall()
    csv_path = Path(EXPORT_DIR) / f"leads_{ts}.csv"
    json_path = Path(EXPORT_DIR) / f"leads_{ts}.json"
    manual_path = Path(EXPORT_DIR) / f"manual_check_{ts}.csv"

    fieldnames = [
        "id",
        "name",
        "address",
        "city",
        "postcode",
        "phone",
        "website",
        "website_source",
        "audit_score",
        "email",
        "category",
        "lat",
        "lon",
    ]
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k) for k in fieldnames})

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(rows, f, indent=2, default=str)

    with get_cursor() as cur:
        cur.execute(
            "select name, address, city, postcode, phone, website, audit_score from leads where qualified=true and (website is null or email is null) order by audit_score desc"
        )
        manual = cur.fetchall()
    with open(manual_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["name", "address", "city", "postcode", "phone", "website", "audit_score"])
        w.writeheader()
        for r in manual:
            w.writerow(r)

    print(f"Exported {len(rows)} leads -> {csv_path}, {json_path}")
    print(f"Manual check {len(manual)} -> {manual_path}")
    print(f"Database: single DATABASE_URL (see .env). Lead source tag: {LEAD_SOURCE}")
    return csv_path, json_path


if __name__ == "__main__":
    export_today()
