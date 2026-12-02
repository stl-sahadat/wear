# Security Specifications

Authentication architecture, cryptographic verification primitives, session lifecycle, and credential boundaries for **STL WEAR**.

---

## Authentication Model

Administrative access (`/admin` and privileged `/api/*` endpoints) is enforced server-side inside `functions/api/[[route]].ts` using Web Crypto API primitives available natively in Cloudflare Workers.

### Credential Verification

- `POST /api/admin/login` parses `{ username, password }` JSON payloads.
- Credentials are evaluated against `env.ADMIN_USERNAME` and `env.ADMIN_PASSWORD` (with server-side defaults configured inside the Pages Function).
- Plain-string early-exit comparison is avoided for credentials: `sha256Equal(a, b)` hashes both inputs via `crypto.subtle.digest("SHA-256", ...)` and performs a fixed-length XOR comparison across the 32-byte digests.

---

## Session Token & Cookie Lifecycle

1. **Signing Key Provisioning (`getAdminSecret`):**
   - Uses `env.ADMIN_SESSION_SECRET` when configured.
   - Otherwise reads `"stl_wear_admin_secret_v1"` from `STL_WEAR_DB` KV; if absent, generates 32 cryptographically random bytes (`crypto.getRandomValues`) and stores the hex secret in KV so every edge isolate validates identical tokens.
2. **Token Construction (`createSessionToken`):**
   - Encodes payload `{ u: username, exp: Date.now() + 604800000 }` (7-day TTL) as Base64URL (`payloadB64`).
   - Signs `payloadB64` with HMAC-SHA256 (`crypto.subtle.sign`) to produce `<payloadB64>.<sigB64>`.
3. **Cookie Attributes:**
   - Name: `stl_admin_session`
   - Attributes: `Path=/; HttpOnly; SameSite=Lax; Max-Age=604800` plus `; Secure` automatically when the request URL protocol is `https:`.
   - `HttpOnly` prevents client-side JavaScript (`document.cookie`) from reading or exfiltrating the token.
4. **Verification & Expiration (`verifySessionToken`):**
   - Recomputes and verifies HMAC-SHA256 signature via `crypto.subtle.verify`.
   - Enforces `Date.now() <= parsed.exp`; expired or tampered tokens are rejected cleanly.
5. **Logout (`POST /api/admin/logout`):**
   - Re-issues `stl_admin_session` with empty value and `Max-Age=0`.

---

## Route Authorization Matrix

| Route Pattern | Protected Methods | Unauthenticated Behavior |
| --- | --- | --- |
| `/api/products` | `POST` | `401 { success: false, message: "Admin authentication required" }` |
| `/api/products/:id` | `PUT`, `DELETE` | `401` |
| `/api/categories` | `POST` | `401` |
| `/api/orders` | `GET` | `401` (protects customer phone numbers and addresses) |
| `/api/orders/:id` | `PATCH` | `401` |
| `/api/coupon` | `GET`, `POST` | `401` |
| `/api/coupon/:id` | `PUT`, `DELETE` | `401` |
| `/api/settings` | `PUT` | `401` |

Public storefront read routes (`GET /api/products`, `GET /api/categories`, `GET /api/settings`, `GET /api/visitor`) and checkout actions (`POST /api/orders`, `POST /api/coupon/validate`, `POST /api/meta-capi`) intentionally do not require an admin session cookie.

---

## Secret Isolation & Repository Hygiene

- `.gitignore` excludes `.env*`, `.wrangler/`, `.next/`, `out/`, `data/db*.json`, and `tsconfig.tsbuildinfo` so runtime secrets, local KV state, and personal database captures are never committed to Git.
- Client components (`src/app/admin/page.tsx`) store no passwords, HMAC secrets, or bypass tokens; session state is authoritative only from `/api/admin/session` and HTTP status checks (`401` forces immediate sign-out in UI).
- Production operators should rotate admin passwords and session keys using Cloudflare Pages encrypted environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`).

---

## Customer Authentication & Portal Isolation

Customer accounts (`/login`, `/register`, `/account`) are cryptographically isolated from administrator privileges:

- **Password Storage:** `POST /api/auth/register` and `POST /api/auth/login` use salted PBKDF2-SHA256 (`100,000` iterations, 16-byte random salt) via `crypto.subtle.deriveBits`.
- **Isolated Session Cookie:** Customer sessions use cookie `stl_customer_session` (`Max-Age=2592000`, `HttpOnly; SameSite=Lax; Secure`), verified strictly for `role === "customer"`. Customer tokens never pass `getAdminSession()`.
- **Guest Tracking Guard:** `GET /api/orders/track` requires both a matching `orderNumber` and normalized Bangladeshi `phone` number (`normalizePhone`) before returning tracking details.
