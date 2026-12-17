"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Result = { ok: boolean; message: string } | null;

export function AddLeadForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [form, setForm] = useState({
    business_name: "",
    phone_number: "",
    email: "",
    website_url: "",
    city: "",
    postcode: "",
    address: "",
    category: "",
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone_number: form.phone_number || undefined,
          email: form.email || undefined,
          website_url: form.website_url || undefined,
          city: form.city || undefined,
          postcode: form.postcode || undefined,
          address: form.address || undefined,
          category: form.category || undefined,
          has_website: Boolean(form.website_url.trim()),
          source: "manual-dashboard",
          status: "NEW",
        }),
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to add lead");
      }
      setResult({ ok: true, message: "Lead added." });
      setForm({ business_name: "", phone_number: "", email: "", website_url: "", city: "", postcode: "", address: "", category: "" });
      router.refresh();
    } catch (err) {
      setResult({ ok: false, message: err instanceof Error ? err.message : "Failed to add lead" });
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full border border-[#0a0a0a] bg-[#fafafa] px-2.5 py-2 text-sm text-[#0a0a0a] outline-none placeholder:text-[#a3a3a3] focus:bg-white focus:shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:bg-zinc-800";
  const labelCls =
    "mb-1 block text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500";

  return (
    <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">Add lead manually</h2>
          <p className="mt-0.5 text-xs text-[#737373] dark:text-zinc-500">Create a lead directly from the hosted dashboard (no pipeline needed).</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="border border-[#0a0a0a] bg-white px-3 py-2 text-xs font-semibold text-[#0a0a0a] shadow-[2px_2px_0px_0px_#0a0a0a] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[2px_2px_0px_0px_#27272a]"
        >
          {open ? "Close" : "Add lead"}
        </button>
      </div>

      {open && (
        <form onSubmit={onSubmit} className="mt-4 border-t border-[#0a0a0a] pt-4 dark:border-zinc-700">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className={labelCls} htmlFor="lead-name">Business name *</label>
              <input id="lead-name" required className={inputCls} value={form.business_name} onChange={(e) => set("business_name", e.target.value)} placeholder="Acme Dental" />
            </div>
            <div>
              <label className={labelCls} htmlFor="lead-phone">Phone</label>
              <input id="lead-phone" className={inputCls} value={form.phone_number} onChange={(e) => set("phone_number", e.target.value)} placeholder="+44..." />
            </div>
            <div>
              <label className={labelCls} htmlFor="lead-email">Email</label>
              <input id="lead-email" type="email" className={inputCls} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="hello@example.com" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls} htmlFor="lead-website">Website</label>
              <input id="lead-website" className={inputCls} value={form.website_url} onChange={(e) => set("website_url", e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className={labelCls} htmlFor="lead-city">City</label>
              <input id="lead-city" className={inputCls} value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="London" />
            </div>
            <div>
              <label className={labelCls} htmlFor="lead-postcode">Postcode</label>
              <input id="lead-postcode" className={inputCls} value={form.postcode} onChange={(e) => set("postcode", e.target.value)} placeholder="SW1A 1AA" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls} htmlFor="lead-address">Address</label>
              <input id="lead-address" className={inputCls} value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, City" />
            </div>
            <div>
              <label className={labelCls} htmlFor="lead-category">Category</label>
              <input id="lead-category" className={inputCls} value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="dentist" />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full border border-[#0a0a0a] bg-[#0a0a0a] px-4 py-2 text-xs font-semibold tracking-widest text-white uppercase shadow-[2px_2px_0px_0px_#525252] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {loading ? "Adding..." : "Save lead"}
              </button>
            </div>
          </div>
          {result && (
            <p className={`mt-3 border px-3 py-2 text-sm ${result.ok ? "border-[#0a0a0a] bg-[#f5f5f5] text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100" : "border-red-600 bg-red-50 text-red-700 dark:border-red-500 dark:bg-red-950 dark:text-red-300"}`}>
              {result.message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
