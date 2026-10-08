"""
Diagnose website staleness + score 0-100 (higher = worse = better prospect).
Free signals only: HTTP status, Wayback CDX, RDAP domain age, tech hints.

Score breakdown (adds up, capped 100):
  +30 no website at all
  +15 http error / dead
  +20 domain <1y or >15y untouched? actually old domain + no recent Wayback = stale
  +15 Wayback last snapshot >3y ago or no snapshot
  +15 thin / no responsive (viewport missing) / tables layout / jquery 1.x
  +10 no booking link + no contact email on page
  +10 phone but no site follow-up weirdness
"""
import re
import time
import json
import requests
from datetime import date, datetime
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from pipeline.config import REQUEST_DELAY_SECONDS, MIN_AUDIT_SCORE, CHAIN_BLOCKLIST
from pipeline.db import get_cursor

HEADERS = {"User-Agent": "teacup-leadgen-uk/1.0"}

def fetch_site(url: str, timeout=12):
    try:
        r = requests.get(url, headers=HEADERS, timeout=timeout, allow_redirects=True)
        return r.status_code, r.text[:200000], r.headers
    except Exception as e:
        return None, str(e), {}

def wayback_last_snapshot(url: str):
    """Free Wayback CDX: last snapshot date or None."""
    try:
        host = urlparse(url).netloc
        if not host:
            return None
        # CDX: get last capture
        cd = f"https://web.archive.org/cdx/search/cdx?url={host}&output=json&limit=1&filter=statuscode:200&sort=timestamp:desc"
        r = requests.get(cd, headers=HEADERS, timeout=10)
        r.raise_for_status()
        j = r.json()
        if len(j) < 2:
            return None
        # j[0] is header, j[1] is row; timestamp at idx 1
        ts = j[1][1]  # YYYYMMDDhhmmss
        return date(int(ts[0:4]), int(ts[4:6]), int(ts[6:8]))
    except Exception:
        return None

def rdap_created(url: str):
    """Free RDAP: domain creation date or None."""
    try:
        host = urlparse(url).netloc.lower().replace("www.", "")
        if not host or "." not in host:
            return None
        # use rdap.org
        r = requests.get(f"https://rdap.org/domain/{host}", headers=HEADERS, timeout=10)
        if r.status_code != 200:
            return None
        j = r.json()
        for ev in j.get("events", []):
            if ev.get("eventAction") == "registration":
                d = ev.get("eventDate","")[:10]
                return date.fromisoformat(d)
    except Exception:
        return None
    return None

def tech_hints(html: str) -> dict:
    soup = BeautifulSoup(html, "lxml") if html else BeautifulSoup("", "lxml")
    hints = {}
    hints["has_viewport"] = bool(soup.find("meta", attrs={"name": "viewport"}))
    hints["has_tables_layout"] = bool(soup.find("table"))
    hints["jquery_old"] = bool(re.search(r"jquery[^\n]*1\.\d", html or "", re.I))
    # booking intent
    text = soup.get_text(" ", strip=True).lower()
    hints["has_booking"] = any(k in text or k in (html or "").lower() for k in ["book online","booking","appointment","book now"])
    hints["has_contact_link"] = bool(soup.find("a", href=re.compile(r"contact", re.I)))
    hints["mailto_count"] = len(re.findall(r"mailto:", html or "", re.I))
    hints["word_count"] = len(text.split())
    return hints

def score_lead(lead: dict) -> tuple[int, dict]:
    breakdown = {}
    score = 0
    website = lead.get("website")
    name = (lead.get("name") or "").lower()

    # chain blocklist — immediate disqualify
    for bad in CHAIN_BLOCKLIST:
        if bad and bad in name:
            return 0, {"disqualify": f"chain:{bad}", "score": 0}

    if not website:
        breakdown["no_website"] = 30
        score += 30
    else:
        status, html, headers = fetch_site(website)
        time.sleep(REQUEST_DELAY_SECONDS)
        breakdown["http_status"] = status
        if status is None or status >= 400:
            breakdown["dead_site"] = 15
            score += 15
        # Wayback + RDAP
        wb = wayback_last_snapshot(website)
        rd = rdap_created(website)
        breakdown["wayback_last"] = wb.isoformat() if wb else None
        breakdown["domain_created"] = rd.isoformat() if rd else None
        if wb:
            age_days = (date.today() - wb).days
            if age_days > 3*365:
                breakdown["stale_wayback"] = 15
                score += 15
            elif age_days > 365:
                breakdown["stale_wayback"] = 5
                score += 5
        else:
            breakdown["no_wayback"] = 10
            score += 10
        if rd:
            dom_age_days = (date.today() - rd).days
            if dom_age_days > 10*365 and (wb and (date.today()-wb).days > 2*365):
                breakdown["old_domain_no_update"] = 10
                score += 10
        # tech
        if status and 200 <= status < 400 and html:
            hints = tech_hints(html)
            breakdown.update(hints)
            if not hints["has_viewport"]:
                breakdown["no_viewport"] = 8
                score += 8
            if hints["has_tables_layout"] and hints["word_count"] < 800:
                breakdown["tables_thin"] = 7
                score += 7
            if hints["jquery_old"]:
                breakdown["jquery_old"] = 5
                score += 5
            if not hints["has_booking"]:
                breakdown["no_booking"] = 10
                score += 10
            if hints["word_count"] < 300:
                breakdown["thin_content"] = 8
                score += 8
        else:
            # couldn't fetch to analyse
            breakdown["no_content_to_score"] = 8
            score += 8

    # email presence will be filled later; penalise no email hint for now not yet
    score = min(100, score)
    breakdown["score"] = score
    return score, breakdown

def diagnose():
    with get_cursor() as cur:
        cur.execute("select id, name, website from leads where audit_score is null order by id")
        rows = cur.fetchall()
    print(f"Diagnosing {len(rows)} leads")
    updated = 0
    for r in rows:
        score, breakdown = score_lead(r)
        disq = breakdown.get("disqualify")
        qualified = (disq is None) and (score >= MIN_AUDIT_SCORE)
        # collect dates for columns
        wb_s = breakdown.get("wayback_last")
        dc_s = breakdown.get("domain_created")
        http_status = breakdown.get("http_status")
        # parse dates safely
        from datetime import date as _d
        wb_d = None
        dc_d = None
        try:
            if wb_s: wb_d = _d.fromisoformat(wb_s)
        except: pass
        try:
            if dc_s: dc_d = _d.fromisoformat(dc_s)
        except: pass
        with get_cursor() as cur:
            cur.execute("""
                update leads set audit_score=%(score)s, audit_breakdown=%(br)s::jsonb,
                    wayback_last_snapshot=%(wb)s, domain_created_at=%(dc)s, http_status=%(hs)s,
                    qualified=%(q)s, disqualify_reason=%(dq)s, updated_at=now() where id=%(id)s
            """, {"score": score, "br": json.dumps(breakdown), "wb": wb_d, "dc": dc_d, "hs": http_status if isinstance(http_status,int) else None, "q": qualified, "dq": disq, "id": r["id"]})
        updated += 1
        print(f"  {r['name'][:40]:40} score {score:3} qualified={qualified} {disq or ''}")
        time.sleep(REQUEST_DELAY_SECONDS*0.5)
    print(f"Diagnosed {updated}")
    return updated

if __name__ == "__main__":
    diagnose()
