# Database Schema Specification

Complete specification of persistent KV data structures, client browser storage, and state mutation workflows for **STL WEAR**.

---

## Storage Layer Hierarchy

| Layer | Engine / Key | Scope & Lifetime | Purpose |
| --- | --- | --- | --- |
| Edge Persistence | Cloudflare KV `STL_WEAR_DB` / key `"stl_wear_db_v1"` | Global account persistence | Stores catalog products, categories, hero slides, orders, coupons, settings, and visitor stats |
| Auth Key Material | Cloudflare KV `STL_WEAR_DB` / key `"stl_wear_admin_secret_v1"` | Global account persistence | Auto-generated 256-bit HMAC signing secret (overridable via `env.ADMIN_SESSION_SECRET`) |
| Build-Time Seed | `data/seed.json` | Bundled read-only artifact | Hydrates initial KV store on first cold start when `"stl_wear_db_v1"` is empty |
| Client Cart | `localStorage` key `"cart"` | Per browser origin | Stores `CartItem[]` across page reloads |
| Client Session | `stl_admin_session` cookie | `HttpOnly`, 7 days | Signed HMAC-SHA256 admin authentication token |

---

## Core Entity Schemas (`src/lib/types.ts`)

### `StoreDatabase`

```json
{
  "products": [],
  "categories": [],
  "heroSlides": [],
  "orders": [],
  "coupons": [],
  "paymentSettings": {},
  "webSettings": {},
  "visitorStats": {
    "totalCount": 8534,
    "todaysCount": 4,
    "visitorIds": []
  }
}
```

### `Product`

```json
{
  "_id": "6ab17e3c2c17143f2bbb86f2",
  "name": "SPIDERMAN FRONT BLACK",
  "price": 550,
  "oldPrice": null,
  "basePrice": 550,
  "storeDiscountApplied": false,
  "storeDiscountPercentage": 0,
  "photo": [
    "https://pub-635ad572cb6242e8ad2fadce14424873.r2.dev/uploads/..."
  ],
  "category": "CRAZY CRITTERS",
  "details": "<p>HTML specification block</p>",
  "sizes": [
    { "size": "M", "stock": 10 },
    { "size": "L", "stock": 10 },
    { "size": "XL", "stock": 10 }
  ],
  "stock": 30,
  "totalStock": 30,
  "isNewRelease": true,
  "orderCount": 0,
  "createdAt": "2026-09-01T00:00:00Z",
  "updatedAt": "2026-09-01T00:00:00Z"
}
```

### `Category` & `HeroSlide`

```json
{
  "_id": "cat_streetcore",
  "name": "STREETCORE",
  "extra": "Front & Back Print Collection",
  "photo": "https://pub-635ad572cb6242e8ad2fadce14424873.r2.dev/uploads/...",
  "isTop": true
}
```

### `Order` & `OrderItem`

```json
{
  "_id": "6ab1...",
  "orderNumber": "STL-123456",
  "name": "Customer Name",
  "phone": "019XXXXXXXX",
  "alterPhone": "",
  "division": "Chattogram",
  "district": "Cumilla",
  "upazila": "Barura",
  "address": "Street address",
  "note": "",
  "products": [
    {
      "productId": "6ab17e3c2c17143f2bbb86f2",
      "name": "SPIDERMAN FRONT BLACK",
      "quantity": 1,
      "price": 550,
      "size": "L",
      "photo": "https://...",
      "category": "CRAZY CRITTERS"
    }
  ],
  "subtotal": 550,
  "shipping": 130,
  "discountAmount": 0,
  "couponCode": "",
  "bkashDiscountType": "percentage",
  "bkashDiscountValue": 10,
  "bkashDiscountAmount": 0,
  "totalPrice": 680,
  "paymentMethod": "cod",
  "transactionId": "",
  "senderBkashNumber": "",
  "status": "pending",
  "createdAt": "2026-11-28T03:00:00.000Z"
}
```

Allowed `status` values: `"pending" | "confirmed" | "shipped" | "delivered" | "cancelled"`.

### `Coupon`

```json
{
  "_id": "cpn_stl10",
  "code": "STL10",
  "discountType": "percentage",
  "discountValue": 10,
  "minOrderAmount": 0,
  "maxDiscountAmount": 500,
  "isActive": true,
  "usedCount": 0,
  "createdAt": "2026-09-01T00:00:00Z"
}
```

### `PaymentSettings` & `WebSettings`

- `PaymentSettings` configures `bkashEnabled`, `bkashDiscountEnabled`, `bkashDiscountType`, `bkashDiscountValue`, `bkashMaxDiscountAmount`, `bkashDiscountAllTime`, `bkashNumber`, `codEnabled`, `freeDeliveryEnabled`, `freeDeliveryMinAmount`, `deliveryChargeDhakaCity` (70), `deliveryChargeDhakaSub` (100), `deliveryChargeOutside` (130), and `orderNotificationEmail`.
- `WebSettings` configures `logo`, `footerLogo`, `adminLogo`, `favicon`, and `siteName`.

---

## Mutation & Stock Synchronization Rules

1. **Cold-Start Seeding:**
   When `env.STL_WEAR_DB.get("stl_wear_db_v1", "json")` returns `null`, `buildSeedDb()` clones `data/seed.json`, merges `PAYMENT_SETTINGS` and `WEB_SETTINGS`, writes `"stl_wear_db_v1"` into KV, and returns the live database object.
2. **Order Creation Side Effects (`POST /api/orders`):**
   - Computes server-side `subtotal` across `products`.
   - Increments `product.orderCount` for each ordered line item.
   - Decrements matching `product.sizes[i].stock` floored at `0`, and recalculates `product.stock` and `product.totalStock`.
   - Increments `coupon.usedCount` when a valid `couponCode` is applied.
   - Prepends new `Order` with generated `orderNumber` (`STL-` + 6-digit timestamp suffix) and initial `status: "pending"`.
3. **Visitor Deduplication (`GET /api/visitor`):**
   Tracks unique `x-visitor-id` values in `visitorStats.visitorIds` capped at the most recent 5,000 entries to prevent unbounded KV value growth.

---

## Backup & Restore Format

Exporting `"stl_wear_db_v1"` from Cloudflare KV yields a single JSON snapshot conforming to `StoreDatabase` (`data/seed.json` shares the exact same schema). Restoring state requires putting the JSON document back into `STL_WEAR_DB` under key `"stl_wear_db_v1"`.
