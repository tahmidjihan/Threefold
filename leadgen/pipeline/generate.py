"""
generate.py — param-driven entrypoint shared by dashboard-triggered runs.

Mirrors the dashboard POST /api/leads/generate params:
    country, city, area, quantity, categories (OSM tags), min_audit_score

Usage:
    python -m pipeline.generate --country UK --city "London" --quantity 20
    python -m pipeline.generate --country UK --city "Manchester" --area "City Centre" \\
        --quantity 50 --tags "amenity=dentist,healthcare=dentist" --min-score 30

Temporarily overrides pipeline.config values, then runs the standard
discover -> diagnose -> find_email -> sync chain.
"""
import argparse

import pipeline.config as config
from pipeline.db import ensure_schema
from pipeline.discover import discover
from pipeline.diagnose import diagnose
from pipeline.find_email import find_emails
from pipeline.sync import export_today


def apply_overrides(
    country: str = "UK",
    city: str = "London",
    area: str | None = None,
    quantity: int = 20,
    tags: list[str] | None = None,
    min_score: int = 30,
) -> str:
    """Override config from explicit params. Returns resolved TARGET_AREAS entry."""
    country_label = country.strip() or "UK"
    city_clean = city.strip()
    if not city_clean:
        raise ValueError("city is required")
    if area and area.strip():
        resolved = f"{city_clean}, {area.strip()}, {country_label}"
    else:
        resolved = f"{city_clean}, {country_label}"

    config.TARGET_AREAS = [resolved]
    config.TARGET_BBOX = ""  # force fresh Nominatim geocode for the new area
    quantity = max(1, min(int(quantity), 100))
    config.MAX_LEADS_PER_AREA = quantity
    config.MAX_LEADS_TOTAL = quantity
    if tags:
        config.TARGET_TAGS = [t.strip() for t in tags if t.strip()]
    config.MIN_AUDIT_SCORE = max(0, min(int(min_score), 100))
    return resolved


def generate(
    country: str = "UK",
    city: str = "London",
    area: str | None = None,
    quantity: int = 20,
    tags: list[str] | None = None,
    min_score: int = 30,
    skip_email: bool = False,
):
    """Full chain with param overrides. Returns (resolved_area, csv_path, json_path)."""
    resolved = apply_overrides(country, city, area, quantity, tags, min_score)
    print(f"== generate: {resolved} x{quantity} ==")
    ensure_schema()
    discover()
    diagnose()
    if not skip_email:
        find_emails()
    csv_path, json_path = export_today()
    return resolved, csv_path, json_path


def main():
    ap = argparse.ArgumentParser(description="Param-driven lead generation")
    ap.add_argument("--country", default="UK", help="Country label, e.g. UK")
    ap.add_argument("--city", default="London", help="City, e.g. London")
    ap.add_argument("--area", default="", help="Optional sub-area / neighbourhood")
    ap.add_argument("--quantity", type=int, default=20, help="How many leads (1-100)")
    ap.add_argument(
        "--tags",
        default="",
        help="Comma-separated OSM tags, e.g. 'amenity=dentist,healthcare=dentist'",
    )
    ap.add_argument("--min-score", type=int, default=30, help="MIN_AUDIT_SCORE 0-100")
    ap.add_argument("--skip-email", action="store_true")
    args = ap.parse_args()

    tags = [t.strip() for t in args.tags.split(",") if t.strip()] or None
    generate(
        country=args.country,
        city=args.city,
        area=args.area or None,
        quantity=args.quantity,
        tags=tags,
        min_score=args.min_score,
        skip_email=args.skip_email,
    )
    print("Done.")


if __name__ == "__main__":
    main()
