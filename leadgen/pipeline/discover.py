"""
UK discovery — 100% free, no API keys.

Flow per TARGET_AREAS entry:
  1. Geocode area -> bbox via Nominatim (free, no key, 1 req/s polite)
     - if TARGET_BBOX set, skip geocoding and use that bbox for all areas
  2. Overpass QL within bbox for TARGET_TAGS (dentist + broader small-biz)
  3. Backfill missing website via DuckDuckGo `ddgs` (free, no key)
  4. Upsert into leads (qualified=null until diagnose)

Tag coverage: amenity=dentist, healthcare=dentist are UK dental staples.
Broader tags (shop=hairdresser/beauty, amenity=cafe) catch neglected sites.
"""
import re
import time
import json
import requests
from pipeline.config import (
    TARGET_AREAS, TARGET_BBOX, TARGET_TAGS, MAX_LEADS_PER_AREA,
    MAX_LEADS_TOTAL, OVERPASS_URL, OVERPASS_FALLBACK_URL,
    NOMINATIM_URL, REQUEST_DELAY_SECONDS, OVERPASS_TIMEOUT_SECONDS,
    LEAD_SOURCE,
)
from pipeline.db import get_cursor, ensure_schema

HEADERS = {"User-Agent": "teacup-leadgen-uk/1.0 (free OSM+DDG; contact teacup)"}

def geocode_area(area: str) -> dict | None:
    """Return {bbox:(s,w,n,e), lat, lon} for area via Nominatim. Falls back to bbox-only if TARGET_BBOX set."""
    if TARGET_BBOX:
        try:
            s,w,n,e = map(float, TARGET_BBOX.split(","))
            lat = (s+n)/2; lon=(w+e)/2
            return {"bbox": (s,w,n,e), "lat": lat, "lon": lon}
        except Exception:
            print(f"Invalid TARGET_BBOX {TARGET_BBOX}")
            return None
    params = {"q": area, "format": "json", "limit": 1, "addressdetails": 0}
    try:
        r = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=15)
        r.raise_for_status()
        arr = r.json()
        if not arr:
            print(f"Nominatim: no result for {area}")
            return None
        bbox = arr[0].get("boundingbox")  # [south,north,west,east] as strings
        south, north, west, east = map(float, bbox)
        lat = float(arr[0].get("lat", (south+north)/2))
        lon = float(arr[0].get("lon", (west+east)/2))
        return {"bbox": (south, west, north, east), "lat": lat, "lon": lon}
    except Exception as e:
        print(f"Nominatim error for {area}: {e}")
        return None

def build_overpass_query(bbox: tuple[float,float,float,float], tags: list[str], limit: int) -> str:
    s,w,n,e = bbox
    bbox_str = f"{s},{w},{n},{e}"
    clean_clauses = []
    for t in tags:
        if "=" in t:
            k,v = t.split("=",1)
            clean_clauses.append(f'nwr["{k}"="{v}"]({bbox_str});')
        else:
            clean_clauses.append(f'nwr["amenity"="{t}"]({bbox_str});')
    body = "\n  ".join(clean_clauses)
    return f"""
[out:json][timeout:{OVERPASS_TIMEOUT_SECONDS}];
(
  {body}
);
out center {limit};
"""

def build_overpass_around_query(lat: float, lon: float, radius_m: int, tags: list[str], limit: int) -> str:
    clean_clauses = []
    for t in tags:
        if "=" in t:
            k,v = t.split("=",1)
            clean_clauses.append(f'nwr["{k}"="{v}"](around:{radius_m},{lat},{lon});')
        else:
            clean_clauses.append(f'nwr["amenity"="{t}"](around:{radius_m},{lat},{lon});')
    body = "\n  ".join(clean_clauses)
    return f"""
[out:json][timeout:{OVERPASS_TIMEOUT_SECONDS}];
(
  {body}
);
out center {limit};
"""

def query_overpass_single(url: str, q: str) -> list[dict]:
    r = requests.post(url, data={"data": q}, headers=HEADERS, timeout=OVERPASS_TIMEOUT_SECONDS+10)
    r.raise_for_status()
    return r.json().get("elements", [])

def query_overpass(bbox, tags, limit, lat=None, lon=None) -> list[dict]:
    use_around = False
    if lat is not None and lon is not None and bbox is not None:
        s,w,n,e = bbox
        if (n-s) > 0.35 or (e-w) > 0.6:
            use_around = True
    # Group tags to keep queries medium-sized (avoid 504 and 429)
    # e.g. 5 tags -> 2 groups of 3 and 2
    groups = [tags[i:i+3] for i in range(0, len(tags), 3)]
    per_group_limit = max(15, limit // max(1, len(groups)) + 5)
    all_elements: dict[str, dict] = {}
    urls = [OVERPASS_URL, OVERPASS_FALLBACK_URL]
    for g in groups:
        success=False
        for attempt, url in enumerate(urls + [OVERPASS_URL]):
            try:
                if use_around:
                    q = build_overpass_around_query(lat, lon, 15000, g, per_group_limit)
                else:
                    q = build_overpass_query(bbox, g, per_group_limit)
                elems = query_overpass_single(url, q)
                for e in elems:
                    key = f"{e.get('type')}:{e.get('id')}"
                    if key not in all_elements:
                        all_elements[key] = e
                success=True
                print(f"  Overpass group {g} -> {len(elems)} elems")
                break
            except Exception as e:
                msg=str(e)
                print(f"Overpass {url} group {g} failed: {e}")
                if "504" in msg:
                    use_around = True
                if "429" in msg:
                    time.sleep(8 + attempt*5)
                else:
                    time.sleep(2 + attempt)
                continue
        if not success:
            print(f"  skip group {g} after retries")
        time.sleep(2)  # polite between groups (Nominatim/Overpass 1 req/s policy)
        if len(all_elements) >= limit:
            break
    return list(all_elements.values())[:limit]

def parse_element(el: dict, tag_source: str) -> dict:
    tags = el.get("tags", {})
    name = tags.get("name") or tags.get("official_name") or "Unknown"
    # website variants OSM uses
    website = tags.get("website") or tags.get("contact:website") or tags.get("url") or None
    if website and not website.startswith("http"):
        website = "https://" + website
    phone = tags.get("phone") or tags.get("contact:phone") or tags.get("telephone") or None
    email = tags.get("email") or tags.get("contact:email") or None
    # address
    addr_parts = [tags.get("addr:housenumber"), tags.get("addr:street"), tags.get("addr:city"), tags.get("addr:postcode")]
    address = ", ".join([p for p in addr_parts if p]) or tags.get("addr:full") or None
    city = tags.get("addr:city") or tags.get("addr:suburb") or None
    postcode = tags.get("addr:postcode")
    # lat/lon: node has lat/lon, way/relation has center
    lat = el.get("lat") or (el.get("center") or {}).get("lat")
    lon = el.get("lon") or (el.get("center") or {}).get("lon")
    # category
    cat = tag_source
    return {
        "osm_id": str(el.get("id")),
        "osm_type": el.get("type"),
        "name": name.strip(),
        "address": address,
        "city": city,
        "postcode": postcode,
        "country": "GB",
        "phone": phone,
        "website": website,
        "website_source": "osm" if website else None,
        "lat": lat,
        "lon": lon,
        "category": cat,
        "email": email,
    }

def ddg_backfill_website(name: str, city: str | None) -> str | None:
    """Free DDG lookup for missing websites. Returns URL or None. Wrapped with timeout."""
    try:
        from ddgs import DDGS
    except ImportError:
        return None
    query = f"{name} {city or ''} UK official website".strip()
    try:
        # Use a thread with timeout to avoid hanging ddgs
        import concurrent.futures
        def _do():
            with DDGS(timeout=10) as ddgs:
                return list(ddgs.text(query, max_results=5, region="uk-en")) or []
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as ex:
            fut = ex.submit(_do)
            results = fut.result(timeout=12)
        for r in results:
            url = r.get("href") or r.get("url") or ""
            if any(bad in url for bad in ["facebook.com","instagram.com","yelp","tripadvisor","google.com"]):
                continue
            if url.startswith("http"):
                return url
    except Exception as e:
        print(f"DDG backfill failed for {name}: {e}")
    return None

def upsert_leads(rows: list[dict]):
    if not rows:
        return 0
    sql = """
    insert into leads (osm_id, osm_type, name, address, city, postcode, country, phone, website, website_source, lat, lon, category, email, source)
    values (%(osm_id)s, %(osm_type)s, %(name)s, %(address)s, %(city)s, %(postcode)s, %(country)s, %(phone)s, %(website)s, %(website_source)s, %(lat)s, %(lon)s, %(category)s, %(email)s, %(source)s)
    on conflict (osm_id, osm_type) where osm_id is not null do update set
        name = excluded.name, address = coalesce(excluded.address, leads.address),
        city = coalesce(excluded.city, leads.city), postcode = coalesce(excluded.postcode, leads.postcode),
        phone = coalesce(excluded.phone, leads.phone), website = coalesce(excluded.website, leads.website),
        website_source = coalesce(excluded.website_source, leads.website_source),
        lat = coalesce(excluded.lat, leads.lat), lon = coalesce(excluded.lon, leads.lon),
        category = excluded.category, email = coalesce(excluded.email, leads.email)
    """
    # postgres upsert per row needs unique index; we also handle non-unique by plain insert fallback
    inserted = 0
    with get_cursor() as cur:
        for r in rows:
            r["source"] = LEAD_SOURCE
            try:
                cur.execute(sql, r)
                inserted += 1
            except Exception as e:
                # fallback: try without on-conflict (no osm_id)
                try:
                    cur.execute("""
                        insert into leads (name, address, city, postcode, country, phone, website, website_source, lat, lon, category, source)
                        values (%(name)s, %(address)s, %(city)s, %(postcode)s, %(country)s, %(phone)s, %(website)s, %(website_source)s, %(lat)s, %(lon)s, %(category)s, %(source)s)
                    """, r)
                    inserted += 1
                except Exception as e2:
                    print(f"Upsert failed for {r.get('name')}: {e2}")
    return inserted

def discover() -> list[dict]:
    ensure_schema()
    all_parsed: dict[str, dict] = {}
    per_area = max(10, MAX_LEADS_PER_AREA)

    for area in TARGET_AREAS:
        print(f"== discover: {area} ==")
        geo = geocode_area(area)
        if not geo:
            print(f"  skip {area}: no geocode")
            continue
        bbox = geo["bbox"]; lat = geo["lat"]; lon = geo["lon"]
        print(f"  bbox {bbox} center {lat:.4f},{lon:.4f}")
        elements = query_overpass(bbox, TARGET_TAGS, per_area*3, lat=lat, lon=lon)
        print(f"  Overpass returned {len(elements)} elements")
        if not elements:
            time.sleep(REQUEST_DELAY_SECONDS)
            continue

        # Map element -> best matching tag for category
        ddg_attempts = 0
        DDG_MAX = 12
        for el in elements[:per_area*2]:
            tags = el.get("tags", {})
            cat = "unknown"
            for t in TARGET_TAGS:
                k,v = t.split("=",1) if "=" in t else ("amenity", t)
                if tags.get(k) == v:
                    cat = t
                    break
            parsed = parse_element(el, cat)
            if parsed["name"] == "Unknown" or not parsed["name"]:
                continue
            key = f"{parsed['osm_type']}:{parsed['osm_id']}"
            if key in all_parsed:
                continue
            # DDG backfill if no website (free, but delayed) — cap to avoid timeout
            if not parsed["website"] and ddg_attempts < DDG_MAX:
                time.sleep(REQUEST_DELAY_SECONDS)
                ddg_url = ddg_backfill_website(parsed["name"], parsed["city"] or area)
                ddg_attempts += 1
                if ddg_url:
                    parsed["website"] = ddg_url
                    parsed["website_source"] = "ddg"
                    print(f"    DDG backfill: {parsed['name']} -> {ddg_url}")
            all_parsed[key] = parsed
            if len(all_parsed) >= per_area:
                break
        time.sleep(REQUEST_DELAY_SECONDS)
        if len(all_parsed) >= MAX_LEADS_TOTAL:
            break

    rows = list(all_parsed.values())[:MAX_LEADS_TOTAL]
    # sort: prefer those with phone+website already, then by name
    rows.sort(key=lambda r: (0 if r["website"] else 1, 0 if r["phone"] else 1))
    n = upsert_leads(rows)
    print(f"Discovered {len(rows)} leads, upserted {n}")
    return rows

if __name__ == "__main__":
    discover()
