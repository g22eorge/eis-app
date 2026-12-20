// After `vite build`: write dist/<slug>.html for each page in
// src/repair-pages/pages.json, from the frame repair-page.html and the page's
// own text in src/repair-pages/<slug>.html. The text is in the HTML itself, so
// search engines read it without running scripts. Prices come from
// src/repair-prices.json, the list the homepage shows.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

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
// A page's kind: "repair" (default), "guide" (an advice article) or
// "guides-index" (the /repair-guides list). Guides get Article data and their
// own footer list; the index body takes {{guide-list}}.
const kindOf = (p) => p.kind ?? "repair";
const repairs = pages.filter((p) => kindOf(p) === "repair");
const guides = pages.filter((p) => kindOf(p) === "guide");
const guideList = () =>
  `<ul class="guide-list">${guides
    .map((g) => `<li><a href="/${g.slug}">${esc(g.h1)}</a><span>${esc(withPrices(g.description))}</span></li>`)
    .join("")}</ul>`;
const business = { "@type": "LocalBusiness", "@id": `${SITE}/#business`, name: "Eagle Info Solutions SMC Limited" };
function jsonldOf(page, url) {
  const description = withPrices(page.description);
  if (kindOf(page) === "guide")
    return { "@context": "https://schema.org", "@type": "Article", headline: page.h1, description, url, mainEntityOfPage: url, inLanguage: "en-GB", datePublished: page.date, author: business, publisher: business, image: `${SITE}${page.photo.src}` };
  if (kindOf(page) === "guides-index")
    return { "@context": "https://schema.org", "@type": "CollectionPage", name: page.h1, description, url, publisher: business };
  return { "@context": "https://schema.org", "@type": "Service", name: page.h1, serviceType: page.nav, description, url, areaServed: { "@type": "City", name: "Kampala" }, provider: business };
}

// The picture a link preview shows (WhatsApp, Facebook, LinkedIn, X): the
// page's own card in public/share/eagle-<slug>.jpg when there is one, drawn by
// scripts/share-cards/render.py, otherwise the homepage card.
function shareOf(page) {
  const own = `public/share/eagle-${page.slug}.jpg`;
  const file = existsSync(new URL(`../${own}`, import.meta.url)) ? `eagle-${page.slug}.jpg` : "eagle-home.jpg";
  return {
    shareImage: `${SITE}/share/${file}`,
    shareAlt: esc(`${page.h1}. Eagle Info Solutions, Bombo Road, Kampala. Call or WhatsApp 0772 006 344.`),
  };
}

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
    body: withPrices(read(`src/repair-pages/${page.slug}.html`)).replace("{{guide-list}}", guideList),
    crumb: kindOf(page) === "guide" ? `<a class="crumb" href="/repair-guides">Repair guides</a>` : `<a class="crumb" href="/repairs">Repairs</a>`,
    relatedHeading: kindOf(page) === "repair" ? "Related repairs" : "Related pages",
    related: links(page.related.map((slug) => {
      if (!bySlug.has(slug)) throw new Error(`build-repair-pages: ${page.slug} links to unknown page ${slug}`);
      return bySlug.get(slug);
    })),
    all: links(repairs),
    guides: links(pages.filter((p) => kindOf(p) !== "repair")),
    jsonld: JSON.stringify(jsonldOf(page, url)).replace(/</g, "\\u003c"),
    ogType: kindOf(page) === "guide" ? "article" : "website",
    ...shareOf(page),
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
