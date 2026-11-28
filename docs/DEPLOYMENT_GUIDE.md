# Deployment Guide

End-to-end hosting, edge routing, build parameters, KV binding configuration, and verification guide for **STL WEAR** on Cloudflare Pages.

---

## Platform Overview

- **Hosting Provider:** Cloudflare Pages
- **Project Name:** `stl-wear`
- **Production Subdomain:** `https://stl-wear.pages.dev`
- **Build Output Directory:** `./out` (Next.js static export)
- **Serverless Runtime:** Cloudflare Pages Functions (`./functions`)
- **Persistent Store:** Cloudflare Workers KV namespace `STL_WEAR_DB`

---

## Configuration (`wrangler.jsonc`)

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "stl-wear",
  "compatibility_date": "2025-11-01",
  "pages_build_output_dir": "./out",
  "kv_namespaces": [
    {
      "binding": "STL_WEAR_DB",
      "id": "8f20dc0291d54fb8aa516849d9719b4d"
    }
  ]
}
```

Ensure `STL_WEAR_DB` is bound to both **Production** and **Preview** environments in the Cloudflare Pages dashboard or via `wrangler.jsonc`.

---

## Routing & Asset Configuration

- `next.config.ts` sets `output: "export"` and `images: { unoptimized: true }` for Cloudflare Pages static asset hosting and R2 image URLs.
- Cloudflare Pages automatically serves clean URLs (`/about` -> `out/about.html`, `/categories/CRAZY%20CRITTERS` -> `out/categories/CRAZY CRITTERS.html`).
- `functions/api/[[route]].ts` handles all `/api/*` requests with `Cache-Control: no-store`.
- `functions/products/[id].ts` and `functions/categories/[name].ts` check `env.ASSETS.fetch(context.request)` first and fall back to static HTML shells only on `404`, enabling runtime-created catalog items to resolve cleanly without redeploying.

---

## Environment Variables (Optional Overrides)

In Cloudflare Pages Project Settings -> Environment Variables (Encrypted), operators may override default worker configuration without code edits:

| Variable | Purpose |
| --- | --- |
| `ADMIN_USERNAME` | Overrides default admin login username |
| `ADMIN_PASSWORD` | Overrides default admin login password |
| `ADMIN_SESSION_SECRET` | Explicit HMAC-SHA256 signing secret (if unset, auto-generated and persisted in KV) |

---

## Build & Deployment Commands

### 1. Clean Build & Static Verification

```bash
rm -rf .next out
npx next typegen
npx tsc --noEmit
npm run build
npx wrangler pages functions build --outfile /tmp/stl-wear-functions.js
```

### 2. Local End-to-End Emulation

```bash
npx wrangler pages dev out --port 8788 --kv STL_WEAR_DB
```

### 3. Production Deployment

```bash
npx wrangler pages deploy out --project-name stl-wear --branch main
```

---

## Post-Deployment Verification Checklist

Verify these endpoints after each deployment:

1. `GET /` returns `HTTP 200` and renders storefront sections and self-hosted fonts.
2. `GET /api/products?limit=2` returns `{ "success": true, "data": [...] }`.
3. `GET /api/categories`, `GET /api/settings`, `GET /api/visitor` return `HTTP 200`.
4. `GET /api/orders` unauthenticated returns `HTTP 401`.
5. `POST /api/admin/login` issues `stl_admin_session` with `HttpOnly; SameSite=Lax; Secure` and unlocks `GET /api/orders` (`HTTP 200`).
6. `POST /api/admin/logout` clears the session cookie and reverts `GET /api/orders` to `HTTP 401`.

---

## Rollback Strategy

Cloudflare Pages retains immutable snapshots per deployment ID (e.g., `https://<hash>.stl-wear.pages.dev`). If a regression is introduced, roll back immediately from Cloudflare Dashboard -> Workers & Pages -> `stl-wear` -> Deployments -> **Rollback to this deployment**.
