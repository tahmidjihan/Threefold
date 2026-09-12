/**
 * Live lead generation — called from POST /api/leads/generate (triggered by dashboard frontend).
 * Free stack only: Nominatim geocode -> Overpass query -> parse -> quick audit score.
 * Mirrors leadgen/pipeline/discover.py + diagnose.py scoring heuristics.
 */

export type GenerateParams = {
  country: string; // e.g. "UK" / "GB"
  city: string; // e.g. "London"
  area?: string; // optional sub-area / neighbourhood, appended to query
  quantity: number; // how many leads to return/insert (1-100)
  categories: string[]; // OSM tags like ["amenity=dentist"]
  minAuditScore: number; // filter threshold 0-100
};

export type RawLead = {
  businessName: string;
  address: string | null;
  city: string | null;
  postcode: string | null;
  country: string;
  phoneNumber: string | null;
  websiteUrl: string | null;
  websiteSource: string | null;
  lat: number | null;
  lon: number | null;
  category: string | null;
  auditScore: number;
  auditBreakdown: Record<string, unknown>;
};

const UA = "threefold-dashboard/1.0 (free OSM+Nominatim; contact threefold)";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

export const DEFAULT_CATEGORIES = [
  "amenity=dentist",
  "healthcare=dentist",
  "shop=hairdresser",
  "shop=beauty",
  "amenity=cafe",
];

export function normalizeCountry(input: string): string {
  const v = input.trim().toUpperCase();
  if (v === "UK" || v === "GB" || v === "UNITED KINGDOM" || v === "GREAT BRITAIN")
    return "GB";
  // pass through 2-letter codes, default GB
  if (/^[A-Z]{2}$/.test(v)) return v;
  return v || "GB";
}

export function buildSearchQuery(p: GenerateParams): string {
  const parts = [p.city.trim()];
  if (p.area?.trim()) parts.push(p.area.trim());
  // Nominatim resolves "London, UK" style — map GB back to UK for readability
  const countryLabel =
    p.country === "GB" ? "UK" : p.country;
  parts.push(countryLabel);
  return parts.join(", ");
}

async function geocode(
  query: string,
): Promise<{ bbox: [number, number, number, number]; lat: number; lon: number } | null> {
  const url = `${NOMINATIM_URL}?${new URLSearchParams({
    q: query,
    format: "json",
    limit: "1",
  })}`;
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Geocode failed (${res.status}) for "${query}"`);
  const arr = (await res.json()) as Array<{
    boundingbox?: [string, string, string, string];
    lat?: string;
    lon?: string;
  }>;
  if (!arr.length) return null;
  const bb = arr[0].boundingbox;
  if (!bb) return null;
  const south = parseFloat(bb[0]);
  const north = parseFloat(bb[1]);
  const west = parseFloat(bb[2]);
  const east = parseFloat(bb[3]);
  const lat = parseFloat(arr[0].lat ?? String((south + north) / 2));
  const lon = parseFloat(arr[0].lon ?? String((west + east) / 2));
  return { bbox: [south, west, north, east], lat, lon };
}

function buildOverpassQuery(
  bbox: [number, number, number, number],
  tags: string[],
  limit: number,
  lat?: number,
  lon?: number,
): string {
  const [s, w, n, e] = bbox;
  const wide = n - s > 0.35 || e - w > 0.6;
  const clauses = tags.map((t) => {
    const [k, v] = t.includes("=") ? t.split("=", 2) : ["amenity", t];
    const kk = k.trim().replace(/"/g, "");
    const vv = (v ?? "").trim().replace(/"/g, "");
    if (wide && lat !== undefined && lon !== undefined) {
      return `nwr["${kk}"="${vv}"](around:15000,${lat},${lon});`;
    }
    return `nwr["${kk}"="${vv}"](${s},${w},${n},${e});`;
  });
  return `[out:json][timeout:60];(\n  ${clauses.join("\n  ")}\n);\nout center ${limit};`;
}

type OsmElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

async function queryOverpass(
  bbox: [number, number, number, number],
  tags: string[],
  limit: number,
  lat: number,
  lon: number,
): Promise<OsmElement[]> {
  // chunk tags 3 per query to avoid 504/429
  const groups: string[][] = [];
  for (let i = 0; i < tags.length; i += 3) groups.push(tags.slice(i, i + 3));
  const seen = new Map<string, OsmElement>();
  const perGroup = Math.max(15, Math.floor(limit / Math.max(1, groups.length)) + 5);

  for (const g of groups) {
    const q = buildOverpassQuery(bbox, g, perGroup, lat, lon);
    let elems: OsmElement[] | null = null;
    for (const url of OVERPASS_URLS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "User-Agent": UA,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ data: q }).toString(),
        });
        if (!res.ok) continue;
        const json = (await res.json()) as { elements?: OsmElement[] };
        elems = json.elements ?? [];
        break;
      } catch {
        continue;
      }
    }
    if (elems) {
      for (const el of elems) {
        const key = `${el.type}:${el.id}`;
        if (!seen.has(key)) seen.set(key, el);
      }
    }
    if (seen.size >= limit) break;
    // polite pause
    await new Promise((r) => setTimeout(r, 1000));
  }
  return [...seen.values()].slice(0, limit);
}

function parseElement(
  el: OsmElement,
  tags: string[],
  fallbackCity: string,
  country: string,
): RawLead | null {
  const t = el.tags ?? {};
  const name = (t.name ?? t.official_name ?? "").trim();
  if (!name) return null;

  let website: string | null =
    t.website ?? t["contact:website"] ?? t.url ?? null;
  if (website && !website.startsWith("http")) website = "https://" + website;

  const addrParts = [t["addr:housenumber"], t["addr:street"], t["addr:city"], t["addr:postcode"]]
    .filter(Boolean)
    .join(", ");
  const address = addrParts || t["addr:full"] || null;
  const city = t["addr:city"] ?? t["addr:suburb"] ?? fallbackCity;
  const postcode = t["addr:postcode"] ?? null;
  const phone = t.phone ?? t["contact:phone"] ?? t.telephone ?? null;
  const email = t.email ?? t["contact:email"] ?? null;

  let category = "unknown";
  for (const tag of tags) {
    const [k, v] = tag.includes("=") ? tag.split("=", 2) : ["amenity", tag];
    if (t[k] === v) {
      category = tag;
      break;
    }
  }

  const lat = el.lat ?? el.center?.lat ?? null;
  const lon = el.lon ?? el.center?.lon ?? null;

  // Quick audit score (sync heuristic — no network crawl here so the
  // request stays fast; full Wayback/RDAP scoring still runs in leadgen pipeline).
  // +30 no website, +10 no phone, +10 no email, +5 thin OSM record
  let score = 0;
  const breakdown: Record<string, unknown> = {};
  if (!website) {
    score += 30;
    breakdown.no_website = 30;
  }
  if (!phone) {
    score += 10;
    breakdown.no_phone = 10;
  }
  if (!email) {
    score += 10;
    breakdown.no_email = 10;
  }
  if (!address) {
    score += 5;
    breakdown.thin_record = 5;
  }
  if (website) {
    score += 15; // needs full diagnose — flag as candidate
    breakdown.needs_full_audit = 15;
  }
  score = Math.min(100, score);
  breakdown.score = score;
  breakdown.source = "dashboard-live-osm";

  return {
    businessName: name,
    address,
    city,
    postcode,
    country,
    phoneNumber: phone,
    websiteUrl: website,
    websiteSource: null,
    lat,
    lon,
    category,
    auditScore: score,
    auditBreakdown: breakdown,
  };
}

export async function generateLeadsLive(params: GenerateParams): Promise<{
  leads: RawLead[];
  resolvedArea: string;
}> {
  const quantity = Math.min(Math.max(params.quantity, 1), 100);
  const tags = params.categories.length ? params.categories : DEFAULT_CATEGORIES;
  const country = normalizeCountry(params.country);
  const query = buildSearchQuery({ ...params, country });

  const geo = await geocode(query);
  if (!geo) throw new Error(`Could not geocode "${query}" — try another city.`);

  // pull 2x so we can filter by minAuditScore and still hit quantity
  const elements = await queryOverpass(geo.bbox, tags, quantity * 2, geo.lat, geo.lon);

  const out: RawLead[] = [];
  const seen = new Set<string>();
  for (const el of elements) {
    const parsed = parseElement(el, tags, params.city.trim(), country);
    if (!parsed) continue;
    const key = `${parsed.businessName.toLowerCase()}|${parsed.postcode ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (parsed.auditScore < params.minAuditScore) continue;
    out.push(parsed);
    if (out.length >= quantity) break;
  }
  // best prospects first (highest score), prefer records with contact info
  out.sort((a, b) => b.auditScore - a.auditScore);
  return { leads: out, resolvedArea: query };
}
