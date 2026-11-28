# Architecture Specification

Comprehensive structural blueprint for **STL WEAR** covering its hybrid static-plus-edge rendering model, component hierarchy, and API request lifecycle.

---

## High-Level Topology

```text
+-------------------------------------------------------------------+
|                        Cloudflare Edge CDN                        |
|  https://stl-wear.pages.dev                                       |
+---------------------------------+---------------------------------+
                                  |
         +------------------------+------------------------+
         |                                                 |
         v                                                 v
+-------------------------+                     +-----------------------------+
| Static Assets (./out)   |                     | Cloudflare Pages Functions  |
| - 59 Next.js Exported   |                     | - functions/api/[[route]].ts|
|   HTML/JS/CSS routes    |                     | - functions/products/[id].ts|
| - Self-hosted fonts &   |                     | - functions/categories/     |
|   STL WEAR PNG/SVG marks|                     |   [name].ts                 |
+------------+------------+                     +--------------+--------------+
             |                                                 |
             | Hydrates live data via fetch("/api/*")          v
             +-------------------------------------> +------------------------+
                                                     | Cloudflare Workers KV  |
                                                     | Binding: STL_WEAR_DB   |
                                                     | Keys:                  |
                                                     | - stl_wear_db_v1       |
                                                     | - stl_wear_admin_      |
                                                     |   secret_v1            |
                                                     +------------------------+
```

---

## Frontend Architecture

### Routing Matrix

| Path | Rendering Mode | Primary Component / Source |
| --- | --- | --- |
| `/` | Static HTML + Client Sync | `src/app/page.tsx` -> `HomeClient` |
| `/products` | Static HTML + React Query | `src/app/products/page.tsx` -> `ProductsCatalogClient` |
| `/products/[id]` | SSG (39 seeded IDs) + Fallback Function + Client Sync | `src/app/products/[id]/page.tsx` -> `ProductDetailClient` |
| `/categories` | Static HTML + Client Sync | `src/app/categories/page.tsx` -> `CategoriesClient` |
| `/categories/[name]` | SSG (4 seeded names) + Fallback Function + Client Sync | `src/app/categories/[name]/page.tsx` -> `CategoryDetailClient` |
| `/new-releases` | Static HTML + Client Sync | `src/app/new-releases/page.tsx` -> `NewReleasesClient` |
| `/cart` | Static Client Route | `src/app/cart/page.tsx` |
| `/checkout` | Static Client Route | `src/app/checkout/page.tsx` |
| `/about`, `/contact`, `/size`, `/return-exchange`, `/shipping-policy`, `/terms` | Static HTML | Pure Server Components reading `src/lib/constants.ts` |
| `/admin` | Static Client Route + Server Auth Gate | `src/app/admin/page.tsx` |

### State Management & Data Sync

- **Initial Render:** Pre-rendered HTML embeds seeded data from `data/seed.json` via `src/lib/seedData.ts`, ensuring immediate first paint without loading flicker on seeded catalog pages.
- **Live Hydration:** `HomeClient`, `NewReleasesClient`, `CategoriesClient`, `CategoryDetailClient`, `ProductDetailClient`, and `ProductsCatalogClient` synchronize with `/api/*` so inventory decrements from orders and catalog edits in `/admin` reflect live across clients.
- **Fallback Routing:** When an administrator adds a new product ID or category name after the static build, `functions/products/[id].ts` and `functions/categories/[name].ts` check `env.ASSETS.fetch(request)`. On a 404, they serve an existing SSG shell (`/products/<firstId>` or `/categories/<firstCategory>`) with HTTP `200`, allowing `useParams()` + `/api/*` hydration to load the new record seamlessly.
- **Shopping Cart State:** Managed client-side in `src/context/CartContext.tsx` using `React.Context` persisted to `localStorage` under `"cart"`.

---

## Backend API Subsystem (`functions/api/[[route]].ts`)

| Endpoint | Methods | Access | Description |
| --- | --- | --- | --- |
| `/api/admin/session` | `GET` | Public check | Returns `{ success: true, authenticated, user? }` |
| `/api/admin/login` | `POST` | Public | Validates admin credentials, sets signed `HttpOnly` cookie |
| `/api/admin/logout` | `POST` | Public | Expires `stl_admin_session` cookie |
| `/api/products` | `GET`, `POST` | `GET` public, `POST` admin | Paginated, filtered, sorted product queries and creation |
| `/api/products/:id` | `GET`, `PUT`, `DELETE` | `GET` public, `PUT`/`DELETE` admin | Product lookup, `?related=true`, updates, and removal |
| `/api/categories` | `GET`, `POST` | `GET` public, `POST` admin | Category listing and creation |
| `/api/orders` | `GET`, `POST` | `POST` public, `GET` admin | Customer order placement (with stock decrement) and admin listing |
| `/api/orders/:id` | `PATCH` | Admin | Updates order fulfillment status |
| `/api/coupon` | `GET`, `POST` | Admin | Lists all coupons or creates a new coupon |
| `/api/coupon/validate` | `POST` | Public | Validates active coupon code and calculates cart discount |
| `/api/coupon/:id` | `PUT`, `DELETE` | Admin | Toggles coupon status or deletes coupon |
| `/api/settings` | `GET`, `PUT` | `GET` public, `PUT` admin | Reads or updates `paymentSettings` and `webSettings` |
| `/api/visitor` | `GET` | Public | Records unique `x-visitor-id` headers and returns counts |
| `/api/meta-capi` | `POST` | Public | Receives analytics event beacons |

---

## Technology Stack Matrix

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | Next.js (App Router, Static Export) | 16.0.0 |
| UI Runtime | React / React DOM | 19.2.0 |
| Language | TypeScript (strict mode) | 5.9.3 |
| Styling | Tailwind CSS + `@tailwindcss/postcss` | 4.1.14 |
| Data Fetching | `@tanstack/react-query` + native `fetch` | 5.90.2 |
| UI Primitives | `@radix-ui/react-dialog`, `lucide-react`, `react-icons`, `sonner` | 1.1.15 / 0.545.0 / 5.5.0 / 2.0.7 |
| Validation | Zod (utility/shared validation) & edge validators | 4.1.12 |
| Edge Compute | Cloudflare Pages Functions | Wrangler 4.x |
| Persistence | Cloudflare Workers KV (`STL_WEAR_DB`) | Managed |
