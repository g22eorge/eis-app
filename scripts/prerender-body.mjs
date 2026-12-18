// After prerender-meta: render the page to HTML and put it inside <div id="root">
// of dist/index.html and every dist/<route>.html, so search engines and AI
// assistants that do not run JavaScript can read the whole site. In the browser
// main.tsx still renders the app with createRoot, which replaces this copy.
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const meta = JSON.parse(readFileSync(new URL("../src/route-meta.json", import.meta.url), "utf8"));

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
let body;
try {
  const { renderToString } = await import("react-dom/server");
  const React = await import("react");
  const { default: Page } = await vite.ssrLoadModule("/src/page.tsx");
  body = renderToString(React.createElement(Page));
} finally {
  await vite.close();
}
if (!body || body.length < 1000) throw new Error("prerender-body: the rendered page is empty");

const ROOT = /<div id="root"([^>]*)><\/div>/;
const files = ["index", ...Object.keys(meta).filter((r) => r !== "top")];
for (const name of files) {
  const file = `dist/${name}.html`;
  const html = readFileSync(file, "utf8");
  if (!ROOT.test(html)) throw new Error(`prerender-body: no empty root in ${file}`);
  writeFileSync(file, html.replace(ROOT, (_, attrs) => `<div id="root"${attrs}>${body}</div>`));
}
console.log(`prerender-body: wrote the page text into ${files.length} files (${Math.round(body.length / 1024)} KB)`);
