import os
from pathlib import Path
from dotenv import load_dotenv

# Centralized env: prefer ROOT .env (../../.env), fall back to local .env.
# Shell env (exported by run.sh) always wins — both loads use override=False.
_HERE = Path(__file__).resolve()
for _parent in [_HERE.parent, *_HERE.parents]:
    _root_env = _parent / ".env"
    _marker = _parent / ".env.example"
    if _root_env.exists() or _marker.exists():
        load_dotenv(_root_env, override=False)
        break
load_dotenv(override=False)  # local ./leadgen/.env legacy fallback

def _list_areas(name: str) -> list[str]:
    raw = os.environ.get(name, "")
    if not raw.strip():
        return []
    # TARGET_AREAS contains commas inside entries like "London, UK" -> split on ; or | first
    if ";" in raw:
        return [s.strip() for s in raw.split(";") if s.strip()]
    if "|" in raw:
        return [s.strip() for s in raw.split("|") if s.strip()]
    # Single comma case like "London, UK" should stay as one area
    # Heuristic: if raw ends with ", UK" and only one comma, keep whole
    if raw.strip().lower().endswith(", uk") and raw.count(",") == 1:
        return [raw.strip()]
    # fallback comma split for tags/blocklists
    return [s.strip() for s in raw.split(",") if s.strip()]

def _list(name: str) -> list[str]:
    raw = os.environ.get(name, "")
    return [s.strip() for s in raw.split(",") if s.strip()]

def _float(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name, str(default)))
    except ValueError:
        return default

def _int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, str(default)))
    except ValueError:
        return default

DATABASE_URL = (
    os.environ.get("LEADGEN_DATABASE_URL")
    or os.environ.get("DATABASE_URL", "postgresql://leadgen:leadgen@localhost:4321/leadgen")
)
SALESITERATE_DATABASE_URL = os.environ.get("SALESITERATE_DATABASE_URL", "").strip()

TARGET_AREAS = _list_areas("TARGET_AREAS") or ["London, UK"]
TARGET_BBOX = os.environ.get("TARGET_BBOX", "").strip()  # south,west,north,east
TARGET_TAGS = _list("TARGET_TAGS") or ["amenity=dentist", "healthcare=dentist"]

MAX_LEADS_PER_AREA = _int("MAX_LEADS_PER_AREA", 80)
MAX_LEADS_TOTAL = _int("MAX_LEADS_TOTAL", 120)
MIN_AUDIT_SCORE = _int("MIN_AUDIT_SCORE", 30)

OVERPASS_URL = os.environ.get("OVERPASS_URL", "https://overpass-api.de/api/interpreter")
OVERPASS_FALLBACK_URL = "https://overpass.kumi.systems/api/interpreter"
NOMINATIM_URL = os.environ.get("NOMINATIM_URL", "https://nominatim.openstreetmap.org/search")
REQUEST_DELAY_SECONDS = _float("REQUEST_DELAY_SECONDS", 1.0)
OVERPASS_TIMEOUT_SECONDS = _int("OVERPASS_TIMEOUT_SECONDS", 60)

EXPORT_DIR = os.environ.get("EXPORT_DIR", "exports")
LEAD_SOURCE = os.environ.get("LEAD_SOURCE", "uk-osm-ddg-free")

CHAIN_BLOCKLIST = [s.lower() for s in _list("CHAIN_BLOCKLIST")] or [
    "mydentist", "bupa dental", "aspen dental", "heartland", "pacific dental"
]

# UK postcodes pattern (loose)
UK_POSTCODE_PREFIXES = None  # reserved for future filtering
