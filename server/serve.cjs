// Production server for eagleinfosolutions.com on the VPS.
//
// Serves the Vite build (dist/) the way Netlify does, and answers the contact
// form at the same URL the site already posts to, /.netlify/functions/contact,
// by running the very same handler (netlify/functions/contact.js). One copy of
// the validation, rate limit and spam filter, whichever host serves the site.
//
// Netlify behaviour reproduced (public/_redirects):
//   - real files are served as they are (privacy.html, sitemap.xml, images...)
//   - every other path falls back to index.html with status 200 (SPA routing)
//
// Environment: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (read by the handler),
// PORT (default 3000).
'use strict';

const path = require('node:path');
const express = require('express');
// Copied next to this file as .cjs by the Dockerfile: package.json declares
// "type": "module", so the handler's CommonJS `exports` only loads as .cjs.
const { handler: contactHandler } = require('./contact-handler.cjs');

const PORT = Number(process.env.PORT) || 3000;
const DIST = path.resolve(__dirname, '..', 'dist');

const app = express();
app.disable('x-powered-by');
// Behind the shared nginx: X-Forwarded-For carries the visitor, which the
// handler's per-IP rate limit depends on. Trust exactly one hop.
app.set('trust proxy', 1);

app.get('/healthz', (_req, res) => res.type('text/plain').send('ok'));

app.all(
  '/.netlify/functions/contact',
  express.text({ type: '*/*', limit: '32kb' }),
  async (req, res) => {
    const result = await contactHandler({
      httpMethod: req.method,
      headers: { ...req.headers, 'x-forwarded-for': req.ip },
      body: typeof req.body === 'string' ? req.body : '',
    });
    res.status(result.statusCode || 200);
    for (const [k, v] of Object.entries(result.headers || {})) res.set(k, v);
    const body = result.body ?? '';
    if (!res.get('Content-Type')) {
      res.type(body.startsWith('{') ? 'application/json' : 'text/plain');
    }
    res.send(body);
  },
);

// Hashed build assets never change; everything else revalidates.
app.use(
  '/assets',
  express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }),
);
// extensions: /repairs serves dist/repairs.html (per-route title and share tags).
// Pages are checked on every visit, so an update shows straight away and a kept
// page never asks for a script that the last deploy removed.
app.use(
  express.static(DIST, {
    maxAge: '1h',
    index: 'index.html',
    extensions: ['html'],
    setHeaders: (res, file) => {
      if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache');
    },
  }),
);

// SPA fallback, as `/* /index.html 200` in public/_redirects.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`eis-web listening on :${PORT}`);
});
