# AI Developer Guide

Operational playbook and persistent repository context for AI coding agents and human engineers working on **STL WEAR**.

---

## Principal Stakeholder Profile

- **Owner / Stakeholder:** Md. Sahadat Hossain
- **Required Form of Address:** `Sahadat vai` or `Sir` (never address by any other name)
- **Language Rule:** Respond in Bengali (Bangla) whenever the user writes in Bengali
- **Contact & Brand Information:**
  - Brand Name: STL WEAR
  - Email: `sahadat.info01@gmail.com`
  - Phone / WhatsApp / bKash: `01944576159` (`+8801944576159`)
  - Address: Barura Bazar, Cumilla, Chattogram
  - Facebook: `https://www.facebook.com/md.sahadat2.0`
  - Instagram: `https://www.instagram.com/stlsahadat/`

---

## Immutable Constitutional Rules

1. **Zero Emoji Policy:**
   Never place emojis anywhere in UI components, headings, buttons, labels, code comments, commit messages, or markdown specifications. Always use vector icons (`lucide-react` / `react-icons`) in UI components.
2. **Clean Slash Routing Only:**
   Every route must use clean slash paths (`/products`, `/categories`, `/about`, `/contact`, `/admin`). Do not introduce hash-fragment navigation (`/#section`).
3. **Typography Standard:**
   Keep `SolaimanLipi` (`Regular`, `Bold`) and `Kalpurush` self-hosted in `public/fonts/` alongside `Inter`, `Noto Serif Bengali`, and `Geist Mono`.
4. **Navbar Exposure Boundary:**
   Do not place a public `Admin` link in `Navbar.tsx` or `Footer.tsx`; `/admin` is accessed directly by URL and protected by server-side authentication.
5. **Credential Hygiene:**
   Never hardcode production secrets in client components or commit runtime credential dumps/state files (`data/db*.json`, `.wrangler/`, `.env*`).
6. **Verify Before Claiming:**
   After every edit batch, run `npx next typegen && npx tsc --noEmit && npm run build` and validate `functions/` via `wrangler pages functions build` before deploying.

---

## Architectural Map

| Directory / File | Responsibility |
| --- | --- |
| `data/seed.json` | Initial seed catalog (39 products, 4 categories, 2 hero slides, coupons `STL10`, `WELCOME50`) |
| `src/lib/seedData.ts` | Static build-time helpers reading `data/seed.json` without `node:fs` |
| `src/lib/constants.ts` | Static copy for brand policies, Bangladesh divisions/districts, `PAYMENT_SETTINGS`, `WEB_SETTINGS` |
| `src/lib/types.ts` | Shared TypeScript interfaces (`Product`, `Category`, `Order`, `Coupon`, `StoreDatabase`) |
| `src/context/CartContext.tsx` | Client cart provider synchronized with browser `localStorage` (`"cart"`) |
| `src/app/**/page.tsx` | Next.js App Router pages (`output: "export"` compatible, no `force-dynamic` or Node FS calls) |
| `src/components/*Client.tsx` | Client hydration wrappers syncing seeded UI state with live `/api/*` KV endpoints |
| `src/app/admin/page.tsx` | Protected admin dashboard with Sign In / Logout and tabs for Overview, Orders, Products, Coupons, Settings |
| `functions/api/[[route]].ts` | Unified Cloudflare Pages Function implementing all REST API routes and auth middleware |
| `functions/products/[id].ts` | Fallback handler serving static shell for products created after build time |
| `functions/categories/[name].ts` | Fallback handler serving static shell for categories created after build time |

---

## High-Frequency Workflows

### 1. Modifying Storefront Pages or Components

- Edit the relevant component under `src/components/` or route under `src/app/`.
- Ensure Server Components only import from `src/lib/seedData.ts` or `src/lib/constants.ts` (never `node:fs`).
- Any client view displaying mutable KV entities (products, categories, settings) must preserve initial seed props and fetch `/api/...` in `useEffect`.

### 2. Adding or Modifying API Routes

- All backend endpoints live in `functions/api/[[route]].ts` (because Next.js `output: "export"` disallows `src/app/api/` route handlers).
- Admin mutations and sensitive reads (`GET /api/orders`, `GET /api/coupon`, `POST/PUT/DELETE` catalog/settings/coupon mutations) MUST call `getAdminSession(request, env)` and return `unauthorizedResponse()` on failure.
- Public storefront endpoints (`GET /api/products`, `GET /api/categories`, `POST /api/orders`, `POST /api/coupon/validate`, `GET /api/settings`, `GET /api/visitor`) must remain accessible without an admin cookie.

### 3. Type Checking, Build & Bundle Verification

```bash
rm -rf .next out
npx next typegen && npx tsc --noEmit && npm run build
npx wrangler pages functions build --outfile /tmp/stl-wear-functions.js
```

---

## Implemented Customer Portal Features

The customer account and order tracking system is active in production:

1. **Customer Authentication (`Sign In` / `Sign Up`) (`/login`, `/register`):**
   PBKDF2 salted password hashing backed by `stl_customer_session` (`HttpOnly` signed cookie), with auto-linking of previous guest orders matching the registered normalized phone number.
2. **Customer Profile & Order Tracking Portal (`/account`, `/track-order`):**
   Authenticated customers manage saved delivery addresses and inspect live order status timelines (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`), courier details (`courierName`, `trackingCode`, `trackingNote`), and activity history. Guests can also track orders by pairing `Order ID` with their checkout phone number at `/track-order`.
