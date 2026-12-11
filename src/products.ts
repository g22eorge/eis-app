// Products with prices and the "Popular models" list come from one table:
// a published Google Sheet when SHEET_CSV_URL is set and reachable, otherwise
// the copy bundled in products.json. Sheet columns (first row, any order):
// Brand, Model, Processor, Specs, Part number, Stock, Price (USD incl. VAT), Popular
//
// Popular column: "Yes" = in the daily rotation, "Always" = always listed, "No" (or blank) = never.
// A row whose Stock says out of stock, sold out, unavailable or a quantity of 0 is hidden everywhere.
import { useEffect, useState } from "react";
import BUNDLED from "./products.json";

// Google Sheets: File > Share > Publish to web > (sheet) > CSV > Publish, paste the link here.
export const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSeIQrMOEVlVEkQrcIEZ0GdF0KC5b-MhBuz-rsIke7VcPsKOYOpKKdryIdvyUh33vp1gHrVhxcvs1xp/pub?gid=108238317&single=true&output=csv";

export type BrandKey = "apple" | "hp" | "dell" | "lenovo";
export type ProductRow = { brand: BrandKey; model: string; processor: string; specs: string; part: string; stock: string; price: string; popular: boolean; always: boolean };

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

const HEADERS: [string, RegExp][] = [
  ["brand", /^brand/i], ["model", /^model/i], ["processor", /^(processor|chip|cpu)/i], ["specs", /^spec/i],
  ["part", /^part/i], ["stock", /^(stock|availab)/i], ["price", /^price/i], ["popular", /^popular/i],
];
const headerKey = (h: string) => HEADERS.find(([, re]) => re.test(h.trim()))?.[0];

/** True when the Stock cell says the item cannot be had: "Out of stock", "Sold out", "Unavailable", "0", "qty 0". */
export function isOutOfStock(stock: string): boolean {
  const s = stock.toLowerCase();
  if (/out of stock|sold out|unavailable|not available|no stock|none left/.test(s)) return true;
  const qty = s.match(/^\s*(\d+)\s*$/) || s.match(/\b(?:qty|quantity|stock)\s*:?\s*(\d+)\b/);
  return !!qty && Number(qty[1]) === 0;
}

function toRow(raw: Record<string, unknown>): ProductRow | null {
  // Accept either short keys (brand, price) or the sheet's headings (Brand, Price (USD incl. VAT)).
  const r: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) { const key = headerKey(k); if (key && !(key in r)) r[key] = String(v ?? ""); }
  const brand = BRANDS[clip(r.brand).toLowerCase()];
  const model = clip(r.model, 120);
  const stock = clip(r.stock, 40);
  if (!brand || !model || isOutOfStock(stock)) return null;
  const pop = clip(r.popular, 10);
  return {
    brand, model,
    processor: clip(r.processor, 80),
    specs: clip(r.specs, 240),
    part: clip(r.part, 40),
    stock,
    price: formatPrice(clip(r.price, 30)),
    popular: /^(y|yes|true|1|always)$/i.test(pop),
    always: /^always$/i.test(pop),
  };
}

export const BUNDLED_ROWS: ProductRow[] = (BUNDLED as Record<string, unknown>[]).map(toRow).filter((r): r is ProductRow => r !== null);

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

export function rowsFromCsv(text: string): ProductRow[] {
  const [head, ...body] = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!head) return [];
  const idx: Record<string, number> = {};
  head.forEach((h, i) => { const key = headerKey(h); if (key && !(key in idx)) idx[key] = i; });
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

/** How many models each brand shows in "Popular models" on a given day. */
export const POPULAR_PER_BRAND = 8;

/** Today's date in Kampala (UTC+3) as a number like 20261211, so everyone sees the same picks all day. */
export function kampalaDay(now = new Date()): number {
  const d = new Date(now.getTime() + 3 * 3600 * 1000);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/**
 * The model names a brand shows today: every "Always" model, then a daily shuffle of
 * the "Yes" models to fill up to `limit`. Same picks for every visitor on the same Kampala day.
 */
export function popularToday(rows: ProductRow[], brand: BrandKey, day = kampalaDay(), limit = POPULAR_PER_BRAND): string[] {
  const mine = rows.filter(r => r.brand === brand && r.popular);
  const pinned = [...new Set(mine.filter(r => r.always).map(r => r.model))];
  const pool = [...new Set(mine.filter(r => !r.always).map(r => r.model))].filter(m => !pinned.includes(m));
  const rand = seeded(day ^ hash(brand));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return [...pinned, ...pool].slice(0, Math.max(limit, pinned.length));
}

export const PRICE_SECTION = "Current prices";
export const PRICE_NOTE = "Prices in US dollars, VAT included, from our latest supplier list. Stock is limited: confirm price and availability on WhatsApp before you buy.";
