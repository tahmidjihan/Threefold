"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const CATEGORY_OPTIONS = [
  "amenity=dentist",
  "healthcare=dentist",
  "shop=hairdresser",
  "shop=beauty",
  "amenity=cafe",
  "shop=bakery",
  "amenity=restaurant",
  "shop=florist",
];

type GenerateResult =
  | { success: true; message: string; data: { found: number; inserted: number; resolvedArea: string } }
  | { success: false; message: string };

export function GenerateLeadsForm() {
  const router = useRouter();
  const [country, setCountry] = useState("UK");
  const [city, setCity] = useState("London");
  const [area, setArea] = useState("");
  const [quantity, setQuantity] = useState(20);
  const [categories, setCategories] = useState<string[]>([
    "amenity=dentist",
    "healthcare=dentist",
  ]);
  const [minAuditScore, setMinAuditScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);

  function toggleCategory(c: string) {
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/leads/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country,
          city,
          area: area || undefined,
          quantity,
          categories,
          minAuditScore,
        }),
      });
      const json = (await res.json()) as GenerateResult;
      setResult(json);
      if (json.success) router.refresh();
    } catch {
      setResult({ success: false, message: "Network error — try again." });
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-2 text-sm text-[#0a0a0a] outline-none placeholder:text-[#a3a3a3] focus:bg-white focus:shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:bg-zinc-800";
  const labelCls =
    "mb-1 block text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]"
    >
      <div className="flex items-center justify-between border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
            Generate leads
          </h2>
          <p className="mt-0.5 text-xs text-[#737373] dark:text-zinc-500">
            Target by country + city, pick quantity — runs live from the
            dashboard
          </p>
        </div>
        <button
          type="submit"
          disabled={loading || !city.trim()}
          className="border border-[#0a0a0a] bg-[#0a0a0a] px-4 py-2 text-xs font-semibold tracking-widest text-white uppercase shadow-[2px_2px_0px_0px_#525252] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-[2px_2px_0px_0px_#525252]"
        >
          {loading ? "Generating…" : "Generate"}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="gen-country" className={labelCls}>
            Country
          </label>
          <input
            id="gen-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="UK"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="gen-city" className={labelCls}>
            City *
          </label>
          <input
            id="gen-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="London"
            required
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="gen-area" className={labelCls}>
            Area / neighbourhood
          </label>
          <input
            id="gen-area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Soho (optional)"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="gen-qty" className={labelCls}>
            Quantity (1–100)
          </label>
          <input
            id="gen-qty"
            type="number"
            min={1}
            max={100}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className={inputCls}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <span className={labelCls}>Business types</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_OPTIONS.map((c) => {
              const active = categories.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  aria-pressed={active}
                  className={`border px-2 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-[#0a0a0a] bg-white text-[#525252] hover:bg-[#fafafa] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label htmlFor="gen-minscore" className={labelCls}>
            Min audit score: {minAuditScore}
          </label>
          <input
            id="gen-minscore"
            type="range"
            min={0}
            max={100}
            step={5}
            value={minAuditScore}
            onChange={(e) => setMinAuditScore(Number(e.target.value))}
            className="w-full accent-[#0a0a0a] dark:accent-zinc-100"
          />
          <p className="mt-1 text-[11px] text-[#737373] dark:text-zinc-500">
            0 = keep everything, higher = only weaker/older sites
          </p>
        </div>
      </div>

      {result && (
        <p
          role="status"
          className={`mt-3 border px-3 py-2 text-sm ${
            result.success
              ? "border-[#0a0a0a] bg-[#f5f5f5] text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              : "border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950 dark:text-red-300"
          }`}
        >
          {result.message}
        </p>
      )}
    </form>
  );
}
