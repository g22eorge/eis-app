// After prerender-meta: render each page to HTML and put it inside <div id="root">
// of dist/index.html and dist/<route>.html (each route shows its own section only), so search engines and AI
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
const bodies = {};
const files = ["index", ...Object.keys(meta).filter((r) => r !== "top")];
try {
  const { renderToString } = await import("react-dom/server");
  const React = await import("react");
  const { default: Page } = await vite.ssrLoadModule("/src/page.tsx");
  for (const name of files) bodies[name] = renderToString(React.createElement(Page, { route: name === "index" ? null : name }));
} finally {
  await vite.close();
}

const ROOT = /<div id="root"([^>]*)><\/div>/;
for (const name of files) {
  const file = `dist/${name}.html`;
  const body = bodies[name];
  if (!body || (body.match(/<h1[ >]/g) ?? []).length !== 1) throw new Error(`prerender-body: ${name} must have text and exactly one h1`);
  const html = readFileSync(file, "utf8");
  if (!ROOT.test(html)) throw new Error(`prerender-body: no empty root in ${file}`);
  writeFileSync(file, html.replace(ROOT, (_, attrs) => `<div id="root"${attrs}>${body}</div>`));
}
console.log(`prerender-body: wrote the page text into ${files.length} files`);
