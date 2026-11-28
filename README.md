# STL WEAR

Full-stack e-commerce storefront and store management platform for **STL WEAR**, built with Next.js 16 (App Router static export), TypeScript, Tailwind CSS v4, and Cloudflare Pages Functions backed by Cloudflare Workers KV.

Live Production Storefront: https://stl-wear.pages.dev/

---

## Executive Summary

STL WEAR is a Bangladesh-focused streetwear and oversized drop-shoulder T-shirt e-commerce platform. The application delivers pre-rendered static pages for catalog speed at the Cloudflare edge while keeping product inventory, categories, checkout orders, coupon codes, payment settings, visitor metrics, and administrator authentication live via Cloudflare Pages Functions and `STL_WEAR_DB` KV storage.

---

## Technical Documentation Index

This repository follows the modular **NI10 Specification Architecture**. Detailed documentation is separated by concern under `docs/`:

| Document | Scope |
| --- | --- |
| [docs/AI_DEVELOPER_GUIDE.md](docs/AI_DEVELOPER_GUIDE.md) | Principal stakeholder profile, immutable engineering rules, directory map, high-frequency workflows, and planned backlog |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System topology, rendering pipeline, static + edge hybrid routing, component hierarchy, and tech stack |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Cloudflare KV persistence schema (`StoreDatabase`), TypeScript interfaces, `localStorage` cart state, and stock mutation lifecycle |
| [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Cloudflare Pages provisioning, `wrangler.jsonc` bindings, Next.js static export build pipeline, and verification checklist |
| [docs/SECURITY_SPECS.md](docs/SECURITY_SPECS.md) | Admin authentication flow, SHA-256 credential digest verification, HMAC-SHA256 `HttpOnly` cookie sessions, and API route guards |

---

## Key Architectural Highlights

- **Hybrid Static + Edge Runtime:** Next.js `output: "export"` pre-renders 59 static and SSG routes (`/` homepage, 39 product detail routes, 4 category detail routes, catalog, checkout, policies, and `/admin`) while client hydration synchronizes live KV mutations from `/api/*`.
- **Dynamic Fallback Functions:** `functions/products/[id].ts` and `functions/categories/[name].ts` intercept post-build dynamic items added through `/admin` and serve the static shell for client-side API hydration without rebuilds.
- **Persistent Cloudflare KV Backend:** `functions/api/[[route]].ts` consolidates all API endpoints (`/api/products`, `/api/categories`, `/api/orders`, `/api/coupon`, `/api/settings`, `/api/visitor`, `/api/admin/*`, `/api/meta-capi`) onto a single Worker function reading and writing `STL_WEAR_DB`.
- **Server-Side Admin Protection:** Admin routes and mutation endpoints validate an HMAC-SHA256 signed `HttpOnly` session cookie (`stl_admin_session`) via Web Crypto APIs.
- **Typography & Localization:** Self-hosted `SolaimanLipi` (`Regular`, `Bold`) and `Kalpurush` Bengali fonts paired with `Inter`, `Noto Serif Bengali`, and `Geist Mono`.

---

## Repository Directory Tree

```text
stl-wear/
|-- .gitignore
|-- README.md
|-- next.config.ts
|-- package.json
|-- postcss.config.mjs
|-- tsconfig.json
|-- wrangler.jsonc
|-- data/
|   `-- seed.json
|-- docs/
|   |-- AI_DEVELOPER_GUIDE.md
|   |-- ARCHITECTURE.md
|   |-- DATABASE_SCHEMA.md
|   |-- DEPLOYMENT_GUIDE.md
|   `-- SECURITY_SPECS.md
|-- functions/
|   |-- api/
|   |   `-- [[route]].ts
|   |-- categories/
|   |   `-- [name].ts
|   `-- products/
|       `-- [id].ts
|-- public/
|   |-- bkash-logo.svg
|   |-- stl-logo-mark-dark.png
|   |-- stl-logo-mark-light.png
|   |-- stl-wear-brand-logo-light.png
|   |-- stl-wear-brand-logo.png
|   |-- stl-wear-icon.svg
|   |-- stl-wear-logo.svg
|   `-- fonts/
|       |-- Kalpurush-Regular.ttf
|       |-- SolaimanLipi-Bold.ttf
|       `-- SolaimanLipi-Regular.ttf
`-- src/
    |-- app/
    |   |-- globals.css
    |   |-- icon.svg
    |   |-- layout.tsx
    |   |-- not-found.tsx
    |   |-- page.tsx
    |   |-- about/page.tsx
    |   |-- admin/page.tsx
    |   |-- cart/page.tsx
    |   |-- categories/
    |   |   |-- page.tsx
    |   |   `-- [name]/page.tsx
    |   |-- checkout/page.tsx
    |   |-- contact/page.tsx
    |   |-- new-releases/page.tsx
    |   |-- products/
    |   |   |-- page.tsx
    |   |   `-- [id]/page.tsx
    |   |-- return-exchange/page.tsx
    |   |-- shipping-policy/page.tsx
    |   |-- size/page.tsx
    |   `-- terms/page.tsx
    |-- components/
    |   |-- CategoriesClient.tsx
    |   |-- CategoryCard.tsx
    |   |-- CategoryDetailClient.tsx
    |   |-- Footer.tsx
    |   |-- HeroSlider.tsx
    |   |-- HomeClient.tsx
    |   |-- Navbar.tsx
    |   |-- NewReleasesClient.tsx
    |   |-- ProductCard.tsx
    |   |-- ProductDetailClient.tsx
    |   |-- ProductsCatalogClient.tsx
    |   |-- Providers.tsx
    |   `-- ui/
    |       |-- button.tsx
    |       |-- dialog.tsx
    |       `-- input.tsx
    |-- context/
    |   `-- CartContext.tsx
    `-- lib/
        |-- constants.ts
        |-- seedData.ts
        |-- types.ts
        `-- utils.ts
```

---

## Quick Start

### Prerequisites

- Node.js 20+ and npm
- Cloudflare Wrangler CLI (`npx wrangler`) for local Functions emulation and Pages deployment

### Installation & Local Development

```bash
npm install
npx next typegen
npx tsc --noEmit
npm run build
```

Run the full static export alongside Cloudflare Pages Functions and local KV emulation:

```bash
npx wrangler pages dev out --port 8788 --kv STL_WEAR_DB
```

---

## Deployment Overview

Production builds output static artifacts to `out/` and compile edge route handlers from `functions/` automatically during deployment:

```bash
npm run build
npx wrangler pages deploy out --project-name stl-wear --branch main
```

See [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for KV namespace binding setup, environment variables, and verification steps.

---

## License & Ownership

- **Owner:** Md. Sahadat Hossain
- **Brand:** STL WEAR
- **Contact:** sahadat.info01@gmail.com | +8801944576159
- **Location:** Barura Bazar, Cumilla, Chattogram, Bangladesh
