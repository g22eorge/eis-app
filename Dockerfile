# eagleinfosolutions.com on the VPS. Built on GitHub's runners by
# .github/workflows/deploy.yml; the server only pulls the image.
#
#   docker build --build-arg VITE_MRMS_API_BASE_URL=https://care.eagleinfosolutions.com -t eis-web .
#   docker run --rm -p 3020:3000 -e SMTP_HOST=... -e SMTP_USER=... -e SMTP_PASS=... eis-web

# ── build: the same `tsc -b && vite build` Netlify runs ──────────────────────
FROM oven/bun:1-debian AS build
WORKDIR /src
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Vite inlines VITE_* at build time: the repair form posts to MRMS at this URL.
ARG VITE_MRMS_API_BASE_URL
ENV VITE_MRMS_API_BASE_URL=${VITE_MRMS_API_BASE_URL}
RUN test -n "$VITE_MRMS_API_BASE_URL" \
      || { echo "VITE_MRMS_API_BASE_URL is required (the repair form's MRMS API)"; exit 1; }
RUN bun run build

# ── runtime deps only ────────────────────────────────────────────────────────
FROM oven/bun:1-debian AS deps
WORKDIR /src
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# ── runner ───────────────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production PORT=3000
WORKDIR /site
COPY --from=deps --chown=node:node /src/node_modules ./node_modules
COPY --from=build --chown=node:node /src/dist ./dist
COPY --chown=node:node server/serve.cjs ./server/serve.cjs
# The Netlify function, unchanged, as CommonJS (package.json is "type": "module").
COPY --chown=node:node netlify/functions/contact.js ./server/contact-handler.cjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/serve.cjs"]
