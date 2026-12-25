// After `vite build`: write dist/<route>.html for each section route, a copy of
// dist/index.html with that route's title, description, canonical and share
// tags. Netlify (pretty URLs) and server/serve.cjs (extensions: ['html']) serve
// /repairs from repairs.html, so link previews and crawlers that do not run
// JavaScript see the right page. The app itself is unchanged.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://www.eagleinfosolutions.com";
const meta = JSON.parse(readFileSync(new URL("../src/route-meta.json", import.meta.url), "utf8"));
let html = readFileSync("dist/index.html", "utf8");

// FAQ search data (schema.org FAQPage), built from the same src/faq.json the
// page renders, so the two cannot drift apart.
const faq = JSON.parse(readFileSync(new URL("../src/faq.json", import.meta.url), "utf8"));
const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};
if (!html.includes("</head>")) throw new Error("prerender-meta: no </head> in dist/index.html");
const withLd = (src, data) => src.replace("</head>", () => `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n  </head>`);
// Only the pages that show the questions carry the FAQ data.
writeFileSync("dist/index.html", withLd(html, faqLd));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const swap = (src, re, value, label, route) => {
  if (!re.test(src)) throw new Error(`prerender-meta: no ${label} tag in dist/index.html (route ${route})`);
  return src.replace(re, value);
};

let n = 0;
for (const [route, { title, description, h1 }] of Object.entries(meta)) {
  if (route === "top") continue;
  const url = `${SITE}/${route}`;
  const t = esc(title), d = esc(description);
  let out = html;
  out = swap(out, /<title>[^<]*<\/title>/, `<title>${t}</title>`, "title", route);
  out = swap(out, /<meta name="description" content="[^"]*"/, `<meta name="description" content="${d}"`, "description", route);
  out = swap(out, /<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`, "canonical", route);
  out = swap(out, /<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`, "og:url", route);
  out = swap(out, /<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${t}"`, "og:title", route);
  out = swap(out, /<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${d}"`, "og:description", route);
  out = swap(out, /<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${t}"`, "twitter:title", route);
  out = swap(out, /<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${d}"`, "twitter:description", route);
  out = withLd(out, {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: h1, item: url },
    ],
  });
  if (route === "faq") out = withLd(out, faqLd);
  writeFileSync(`dist/${route}.html`, out);
  n++;
}
console.log(`prerender-meta: wrote ${n} route pages`);
