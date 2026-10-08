"""
Daily orchestrator — called by Docker, compose scheduler, or GitHub Actions.
Chain: discover -> diagnose -> find_email -> sync
All free, no API keys. UK-targeted via TARGET_AREAS.
"""
from pipeline.discover import discover
from pipeline.diagnose import diagnose
from pipeline.find_email import find_emails
from pipeline.sync import export_today
from pipeline.db import ensure_schema

def main():
    print("== ensure schema ==")
    ensure_schema()
    print("== 1/4 discover (OSM + DDG backfill) ==")
    discover()
    print("== 2/4 diagnose (Wayback + RDAP + tech score) ==")
    diagnose()
    print("== 3/4 find_email (site crawl) ==")
    find_emails()
    print("== 4/4 sync/export (+ SalesIterate if configured) ==")
    export_today()
    print("Done.")

if __name__ == "__main__":
    main()
