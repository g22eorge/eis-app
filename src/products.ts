// Products with prices and the "Popular models" list come from one table:
// a published Google Sheet when SHEET_CSV_URL is set and reachable, otherwise
// the copy bundled in products.json. Sheet columns (first row, any order):
// Brand, Model, Processor, Specs, Part number, Stock, Price (USD incl. VAT), Popular
import { useEffect, useState } from "react";
import BUNDLED from "./products.json";

// Google Sheets: File > Share > Publish to web > (sheet) > CSV > Publish, paste the link here.
export const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSeIQrMOEVlVEkQrcIEZ0GdF0KC5b-MhBuz-rsIke7VcPsKOYOpKKdryIdvyUh33vp1gHrVhxcvs1xp/pub?gid=108238317&single=true&output=csv";

export type BrandKey = "apple" | "hp" | "dell" | "lenovo";
export type ProductRow = { brand: BrandKey; model: string; processor: string; specs: string; part: string; stock: string; price: string; popular: boolean };

const BRANDS: Record<string, BrandKey> = { apple: "apple", hp: "hp", dell: "dell", lenovo: "lenovo" };
export const BRAND_NAME: Record<BrandKey, string> = { apple: "Apple", hp: "HP", dell: "Dell", lenovo: "Lenovo" };
const MAX_ROWS = 500;
const clip = (v: unknown, n = 160) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);

/** "$1,625.31", "1625.31" or "1,625" become "$1,625.31"; anything else is kept as typed. */
export function formatPrice(raw: string): string {
  const v = raw.replace(/[$,\s]|USD/gi, "");
  if (!v) return "";
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return clip(raw, 30);
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toRow(r: Record<string, string>): ProductRow | null {
  const brand = BRANDS[clip(r.brand).toLowerCase()];
  const model = clip(r.model, 120);
  if (!brand || !model) return null;
  return {
    brand, model,
    processor: clip(r.processor, 80),
    specs: clip(r.specs, 240),
    part: clip(r.part, 40),
    stock: clip(r.stock, 40),
    price: formatPrice(clip(r.price, 30)),
    popular: /^(y|yes|true|1)$/i.test(clip(r.popular, 5)),
  };
}

export const BUNDLED_ROWS: ProductRow[] = (BUNDLED as Record<string, string>[]).map(toRow).filter((r): r is ProductRow => r !== null);

/** RFC 4180 CSV: quoted fields, doubled quotes, commas and line breaks inside quotes. */
export function parseCsv(text: string): string[][] {
  const out: string[][] = []; let row: string[] = []; let f = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); out.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); out.push(row); }
  return out;
}

const HEADERS: [keyof Record<string, string>, RegExp][] = [
  ["brand", /^brand/i], ["model", /^model/i], ["processor", /^(processor|chip|cpu)/i], ["specs", /^spec/i],
  ["part", /^part/i], ["stock", /^(stock|availab)/i], ["price", /^price/i], ["popular", /^popular/i],
];

export function rowsFromCsv(text: string): ProductRow[] {
  const [head, ...body] = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!head) return [];
  const idx: Record<string, number> = {};
  head.forEach((h, i) => { const hit = HEADERS.find(([, re]) => re.test(h.trim())); if (hit && !(hit[0] in idx)) idx[hit[0]] = i; });
  if (!("brand" in idx) || !("model" in idx)) return [];
  return body.slice(0, MAX_ROWS).map(cells => {
    const r: Record<string, string> = {};
    for (const k in idx) r[k] = cells[idx[k]] ?? "";
    return toRow(r);
  }).filter((r): r is ProductRow => r !== null);
}

/** Rows from the sheet when it loads and has at least one product, else the bundled copy. */
export function useProducts(): ProductRow[] {
  const [rows, setRows] = useState<ProductRow[]>(BUNDLED_ROWS);
  useEffect(() => {
    if (!SHEET_CSV_URL) return;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    fetch(SHEET_CSV_URL, { signal: ctl.signal, cache: "no-store" })
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then(text => { const got = rowsFromCsv(text); if (got.length) setRows(got); })
      .catch(() => { /* keep the bundled copy */ })
      .finally(() => clearTimeout(t));
    return () => { clearTimeout(t); ctl.abort(); };
  }, []);
  return rows;
}

export const PRICE_SECTION = "Current prices";
export const PRICE_NOTE = "Prices in US dollars, VAT included, from our latest supplier list. Stock is limited: confirm price and availability on WhatsApp before you buy.";
