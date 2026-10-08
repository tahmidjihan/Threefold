"""
Email finder — site crawl only, free, no API keys.

Checks: homepage + /contact + /contact-us + /about for mailto: and plain emails.
Deobfuscates [at]/[dot], filters false positives (js/css).
"""
import re
import time
import requests
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup
from pipeline.config import REQUEST_DELAY_SECONDS
from pipeline.db import get_cursor

HEADERS = {"User-Agent": "teacup-leadgen-uk/1.0"}
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@(?:[a-zA-Z0-9\-]+\.)+[a-zA-Z]{2,}", re.I)
OBFUSCATED_RE = re.compile(r"([a-zA-Z0-9._%+\-]+)\s*(?:\[at\]|\(at\)| AT )\s*([a-zA-Z0-9.\-]+)\s*(?:\[dot\]|\(dot\)| DOT )\s*([a-zA-Z.\-]+)", re.I)
BLOCKED_EXT = (".js",".css",".png",".jpg",".jpeg",".gif",".svg",".woff",".pdf")

def deobfuscate(text: str) -> str:
    def repl(m):
        return f"{m.group(1)}@{m.group(2)}.{m.group(3)}".replace("..",".")
    return OBFUSCATED_RE.sub(repl, text)

def extract_emails(html: str) -> list[str]:
    if not html:
        return []
    text = deobfuscate(html)
    # also parse mailto
    soup = BeautifulSoup(html, "lxml")
    mailtos = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if href.lower().startswith("mailto:"):
            addr = href[7:].split("?")[0].strip()
            if addr:
                mailtos.append(addr)
    found = EMAIL_RE.findall(text)
    # dedup, filter junk
    seen=set()
    out=[]
    for e in mailtos + found:
        e=e.strip().lower().rstrip(".,;:")
        if e in seen: continue
        if any(e.endswith(ext) for ext in BLOCKED_EXT): continue
        if e.startswith("example@") or "noreply" in e or "sentry" in e: continue
        # very basic domain check
        if e.count("@")!=1: continue
        seen.add(e)
        out.append(e)
    # prefer non-generic? but return first
    # prioritise info@, contact@, hello@ over random
    out.sort(key=lambda x: (0 if x.split("@")[0] in ("info","contact","hello","enquiries","enquiry","admin","office") else 1))
    return out

def crawl_for_email(website: str) -> str | None:
    if not website or not website.startswith("http"):
        return None
    paths = ["", "/contact", "/contact-us", "/about", "/contact.html"]
    for p in paths:
        url = urljoin(website.rstrip("/")+"/", p.lstrip("/")) if p else website
        try:
            r = requests.get(url, headers=HEADERS, timeout=10, allow_redirects=True)
            if r.status_code != 200 or not r.text:
                continue
            emails = extract_emails(r.text)
            if emails:
                return emails[0]
            time.sleep(REQUEST_DELAY_SECONDS*0.5)
        except Exception:
            continue
        time.sleep(REQUEST_DELAY_SECONDS*0.5)
    return None

def find_emails():
    with get_cursor() as cur:
        cur.execute("select id, name, website, email from leads where qualified=true and email is null order by audit_score desc nulls last")
        rows = cur.fetchall()
    print(f"Finding emails for {len(rows)} qualified leads")
    found=0
    for r in rows:
        if not r["website"]:
            continue
        email = crawl_for_email(r["website"])
        if email:
            with get_cursor() as cur:
                cur.execute("update leads set email=%s, email_source='site_scrape', updated_at=now() where id=%s", (email, r["id"]))
            found+=1
            print(f"  {r['name'][:30]:30} -> {email}")
        else:
            print(f"  {r['name'][:30]:30} no email")
        time.sleep(REQUEST_DELAY_SECONDS)
    print(f"Emails found: {found}/{len(rows)}")
    return found

if __name__ == "__main__":
    find_emails()
