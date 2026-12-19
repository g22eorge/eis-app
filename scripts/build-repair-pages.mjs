// After `vite build`: write dist/<slug>.html for each page in
// src/repair-pages/pages.json, from the frame repair-page.html and the page's
// own text in src/repair-pages/<slug>.html. The text is in the HTML itself, so
// search engines read it without running scripts. Prices come from
// src/repair-prices.json, the list the homepage shows.
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const SITE = "https://www.eagleinfosolutions.com";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const pages = JSON.parse(read("src/repair-pages/pages.json"));
const prices = JSON.parse(read("src/repair-prices.json"));
const sitemap = read("public/sitemap.xml");
const frame = readFileSync("dist/repair-page.html", "utf8");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const bySlug = new Map(pages.map((p) => [p.slug, p]));

function priceOf(group, name) {
  const row = prices[group]?.find((p) => p.name === name);
  if (!row) throw new Error(`build-repair-pages: no price "${name}" under "${group}"`);
  return row.from;
}
const priceTable = (group, names) =>
  `<table class="prices"><thead><tr><th scope="col">Repair</th><th scope="col">Price from (UGX)</th></tr></thead><tbody>${names
    .split("|")
    .map((n) => `<tr><td>${esc(n)}</td><td>${priceOf(group, n)}</td></tr>`)
    .join("")}</tbody></table>`;
const withPrices = (s) =>
  s
    .replace(/\{\{prices:(\w+):([^}]+)\}\}/g, (_, g, names) => priceTable(g, names))
    .replace(/\{\{price:(\w+):([^}]+)\}\}/g, (_, g, name) => priceOf(g, name));
const links = (list) => list.map((p) => `<a href="/${p.slug}">${esc(p.nav)}</a>`).join("\n          ");

for (const page of pages) {
  const url = `${SITE}/${page.slug}`;
  if (!sitemap.includes(`<loc>${url}</loc>`)) throw new Error(`build-repair-pages: ${url} is not in public/sitemap.xml`);
  const { photo } = page;
  const values = {
    title: esc(page.title),
    description: esc(withPrices(page.description)),
    url,
    h1: esc(page.h1),
    lead: esc(page.lead),
    wa: esc(`https://api.whatsapp.com/send/?phone=256772006344&text=${encodeURIComponent(page.wa)}`),
    photo: `<figure class="top-photo"><img src="${photo.src}" alt="${esc(photo.alt)}" width="${photo.w}" height="${photo.h}" /><figcaption>${esc(photo.caption)}</figcaption></figure>`,
    body: withPrices(read(`src/repair-pages/${page.slug}.html`)),
    related: links(page.related.map((slug) => {
      if (!bySlug.has(slug)) throw new Error(`build-repair-pages: ${page.slug} links to unknown page ${slug}`);
      return bySlug.get(slug);
    })),
    all: links(pages),
    jsonld: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.h1,
      serviceType: page.nav,
      description: withPrices(page.description),
      url,
      areaServed: { "@type": "City", name: "Kampala" },
      provider: { "@type": "LocalBusiness", "@id": `${SITE}/#business`, name: "Eagle Info Solutions SMC Limited" },
    }).replace(/</g, "\\u003c"),
  };
  const out = frame.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error(`build-repair-pages: unknown slot {{${key}}}`);
    return values[key];
  });
  if (out.includes("{{")) throw new Error(`build-repair-pages: unfilled slot in ${page.slug}`);
  writeFileSync(`dist/${page.slug}.html`, out);
}
rmSync("dist/repair-page.html");
console.log(`build-repair-pages: wrote ${pages.length} pages`);
