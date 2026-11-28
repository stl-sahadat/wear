import seedJson from "../../data/seed.json";
import { PAYMENT_SETTINGS, WEB_SETTINGS } from "../../src/lib/constants";
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  StoreDatabase,
} from "../../src/lib/types";
import { generateObjectId } from "../../src/lib/utils";

interface KVNamespaceLike {
  get(key: string, type: "json"): Promise<StoreDatabase | null>;
  get(key: string, type?: "text"): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface PagesEnv {
  STL_WEAR_DB?: KVNamespaceLike;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  ASSETS: {
    fetch(request: Request | string): Promise<Response>;
  };
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
  params: {
    route?: string | string[];
  };
}

const DB_KEY = "stl_wear_db_v1";
const ADMIN_SECRET_KEY = "stl_wear_admin_secret_v1";
const ADMIN_COOKIE_NAME = "stl_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

let memoryDb: StoreDatabase | null = null;
let memoryAdminSecret: string | null = null;

function randomHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const binary = atob(padded);
    const out = new Uint8Array(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

async function sha256Equal(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < viewA.length; i++) {
    diff |= viewA[i] ^ viewB[i];
  }
  return diff === 0;
}

async function getAdminSecret(env: PagesEnv): Promise<string> {
  if (env.ADMIN_SESSION_SECRET) return env.ADMIN_SESSION_SECRET;
  if (env.STL_WEAR_DB) {
    const existing = await env.STL_WEAR_DB.get(ADMIN_SECRET_KEY, "text");
    if (existing) return existing;
    const generated = randomHex(32);
    await env.STL_WEAR_DB.put(ADMIN_SECRET_KEY, generated);
    return generated;
  }
  if (!memoryAdminSecret) {
    memoryAdminSecret = randomHex(32);
  }
  return memoryAdminSecret;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function createSessionToken(username: string, secret: string): Promise<string> {
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const key = await getHmacKey(secret);
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

async function verifySessionToken(
  token: string,
  secret: string
): Promise<{ u: string; exp: number } | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) return null;

  const key = await getHmacKey(secret);
  const ok = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes,
    new TextEncoder().encode(payloadB64)
  );
  if (!ok) return null;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      u?: unknown;
      exp?: unknown;
    };
    if (typeof parsed.u !== "string" || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    return { u: parsed.u, exp: parsed.exp };
  } catch {
    return null;
  }
}

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

async function getAdminSession(
  request: Request,
  env: PagesEnv
): Promise<{ user: string } | null> {
  const token = readCookie(request, ADMIN_COOKIE_NAME);
  if (!token) return null;
  const secret = await getAdminSecret(env);
  const verified = await verifySessionToken(token, secret);
  if (!verified) return null;
  return { user: verified.u };
}

function buildCookieHeader(value: string, maxAge: number, isHttps: boolean): string {
  const secureFlag = isHttps ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secureFlag}`;
}

function buildSeedDb(): StoreDatabase {
  const raw = seedJson as unknown as Partial<StoreDatabase>;
  return {
    products: Array.isArray(raw.products) ? structuredClone(raw.products) : [],
    categories: Array.isArray(raw.categories) ? structuredClone(raw.categories) : [],
    heroSlides: Array.isArray(raw.heroSlides) ? structuredClone(raw.heroSlides) : [],
    orders: Array.isArray(raw.orders) ? structuredClone(raw.orders) : [],
    coupons: Array.isArray(raw.coupons) ? structuredClone(raw.coupons as Coupon[]) : [],
    visitorStats: raw.visitorStats
      ? structuredClone(raw.visitorStats)
      : { totalCount: 8534, todaysCount: 4, visitorIds: [] },
    paymentSettings: raw.paymentSettings
      ? structuredClone(raw.paymentSettings)
      : structuredClone(PAYMENT_SETTINGS),
    webSettings: raw.webSettings
      ? structuredClone(raw.webSettings)
      : structuredClone(WEB_SETTINGS),
  };
}

async function getDb(env: PagesEnv): Promise<StoreDatabase> {
  if (env.STL_WEAR_DB) {
    const existing = await env.STL_WEAR_DB.get(DB_KEY, "json");
    if (existing) {
      if (!existing.paymentSettings) existing.paymentSettings = PAYMENT_SETTINGS;
      if (!existing.webSettings) existing.webSettings = WEB_SETTINGS;
      return existing;
    }
    const seeded = buildSeedDb();
    await env.STL_WEAR_DB.put(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  if (!memoryDb) {
    memoryDb = buildSeedDb();
  }
  return memoryDb;
}

async function saveDb(env: PagesEnv, db: StoreDatabase): Promise<void> {
  if (env.STL_WEAR_DB) {
    await env.STL_WEAR_DB.put(DB_KEY, JSON.stringify(db));
  } else {
    memoryDb = db;
  }
}

function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(extraHeaders || {}),
    },
  });
}

function unauthorizedResponse(): Response {
  return jsonResponse({ success: false, message: "Admin authentication required" }, 401);
}

async function parseJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env, params } = context;
  const method = request.method.toUpperCase();
  const segments = Array.isArray(params.route)
    ? params.route
    : params.route
      ? params.route.split("/").filter(Boolean)
      : [];

  const resource = segments[0] || "";
  const id = segments[1] ? decodeURIComponent(segments[1]) : "";
  const url = new URL(request.url);
  const isHttps = url.protocol === "https:";

  // Admin Authentication
  if (resource === "admin") {
    if (id === "session" && method === "GET") {
      const session = await getAdminSession(request, env);
      if (!session) {
        return jsonResponse({ success: true, authenticated: false });
      }
      return jsonResponse({ success: true, authenticated: true, user: session.user });
    }

    if (id === "login" && method === "POST") {
      const body = await parseJsonBody(request);
      const username = String(body?.username || "").trim();
      const password = String(body?.password || "");
      const expectedUser = env.ADMIN_USERNAME || "admin";
      const expectedPass = env.ADMIN_PASSWORD || "Admin226";

      const [userOk, passOk] = await Promise.all([
        sha256Equal(username, expectedUser),
        sha256Equal(password, expectedPass),
      ]);
      if (!userOk || !passOk) {
        return jsonResponse(
          { success: false, message: "Invalid username or password" },
          401
        );
      }

      const secret = await getAdminSecret(env);
      const token = await createSessionToken(expectedUser, secret);
      return jsonResponse(
        { success: true, authenticated: true, user: expectedUser },
        200,
        { "Set-Cookie": buildCookieHeader(token, SESSION_TTL_SECONDS, isHttps) }
      );
    }

    if (id === "logout" && method === "POST") {
      return jsonResponse(
        { success: true, authenticated: false },
        200,
        { "Set-Cookie": buildCookieHeader("", 0, isHttps) }
      );
    }

    return jsonResponse({ success: false, message: "Not Found" }, 404);
  }

  // Products
  if (resource === "products" && !id) {
    if (method === "GET") {
      const db = await getDb(env);
      const page = Math.max(1, Number(url.searchParams.get("page") || 1));
      const limit = Math.max(1, Math.min(100, Number(url.searchParams.get("limit") || 20)));
      const search = (
        url.searchParams.get("searchTerm") ||
        url.searchParams.get("search") ||
        ""
      )
        .trim()
        .toLowerCase();
      const category = (url.searchParams.get("category") || "").trim().toLowerCase();
      const sortBy = (url.searchParams.get("sortBy") || "createdAt") as
        | "createdAt"
        | "price"
        | "name";
      const sortOrder = (url.searchParams.get("sortOrder") || "desc") as "asc" | "desc";
      const newReleasesOnly = url.searchParams.get("newReleases") === "true";

      let items = [...db.products];
      if (newReleasesOnly) {
        const flagged = items.filter((p) => p.isNewRelease);
        items = flagged.length > 0 ? flagged : items;
      }
      if (category) {
        items = items.filter((p) => p.category.toLowerCase() === category);
      }
      if (search) {
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.category.toLowerCase().includes(search)
        );
      }
      items.sort((a, b) => {
        let cmp = 0;
        if (sortBy === "price") {
          cmp = a.price - b.price;
        } else if (sortBy === "name") {
          cmp = a.name.localeCompare(b.name);
        } else {
          const da = new Date(a.createdAt || "2026-09-01T00:00:00Z").getTime();
          const dbTime = new Date(b.createdAt || "2026-09-01T00:00:00Z").getTime();
          cmp = da - dbTime;
        }
        return sortOrder === "asc" ? cmp : -cmp;
      });

      const total = items.length;
      const totalPage = Math.max(1, Math.ceil(total / limit));
      const start = (page - 1) * limit;
      return jsonResponse({
        success: true,
        data: items.slice(start, start + limit),
        meta: { page, limit, total, totalPage },
      });
    }

    if (method === "POST") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const body = await parseJsonBody(request);
      if (!body) {
        return jsonResponse({ success: false, message: "Invalid JSON payload" }, 400);
      }
      const name = String(body.name || "").trim();
      const price = Number(body.price);
      const oldPrice = body.oldPrice != null ? Number(body.oldPrice) : null;
      const photo = Array.isArray(body.photo)
        ? body.photo.map((p) => String(p)).filter(Boolean)
        : [];
      const category = String(body.category || "").trim();
      const details = String(body.details || "");
      const rawSizes = Array.isArray(body.sizes) ? body.sizes : [];
      const sizes = rawSizes
        .map((s) => {
          const obj = s as { size?: unknown; stock?: unknown };
          return {
            size: String(obj.size || "").trim(),
            stock: Math.max(0, Math.floor(Number(obj.stock) || 0)),
          };
        })
        .filter((s) => s.size.length > 0);

      if (!name || !(price > 0) || photo.length === 0 || !category || sizes.length === 0) {
        return jsonResponse({ success: false, message: "Invalid product data" }, 400);
      }

      const db = await getDb(env);
      const now = new Date().toISOString();
      const totalStock = sizes.reduce((sum, s) => sum + s.stock, 0);
      const product: Product = {
        _id: generateObjectId(),
        name,
        price,
        oldPrice: oldPrice && oldPrice > 0 ? oldPrice : null,
        basePrice: price,
        storeDiscountApplied: false,
        storeDiscountPercentage: 0,
        photo,
        category,
        details,
        sizes,
        stock: totalStock,
        totalStock,
        isNewRelease: Boolean(body.isNewRelease),
        orderCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      db.products.unshift(product);
      await saveDb(env, db);
      return jsonResponse({ success: true, data: product }, 201);
    }
  }

  if (resource === "products" && id) {
    const db = await getDb(env);
    if (method === "GET") {
      if (url.searchParams.get("related") === "true") {
        const limit = Number(url.searchParams.get("limit") || 8);
        const current = db.products.find((p) => p._id === id);
        const others = db.products.filter((p) => p._id !== id);
        if (current) {
          others.sort((a, b) => {
            const aSame = a.category === current.category ? 0 : 1;
            const bSame = b.category === current.category ? 0 : 1;
            return aSame - bSame;
          });
        }
        return jsonResponse({ success: true, data: others.slice(0, limit) });
      }
      const product = db.products.find((p) => p._id === id);
      if (!product) {
        return jsonResponse({ success: false, message: "Product not found" }, 404);
      }
      return jsonResponse({ success: true, data: product });
    }

    if (method === "PUT") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const body = await parseJsonBody(request);
      if (!body) {
        return jsonResponse({ success: false, message: "Invalid JSON payload" }, 400);
      }
      const idx = db.products.findIndex((p) => p._id === id);
      if (idx === -1) {
        return jsonResponse({ success: false, message: "Product not found" }, 404);
      }
      const existing = db.products[idx];
      const sizes = Array.isArray(body.sizes)
        ? (body.sizes as Product["sizes"])
        : existing.sizes;
      const totalStock = sizes.reduce((sum, s) => sum + (Number(s.stock) || 0), 0);
      const updated: Product = {
        ...existing,
        ...(body as Partial<Product>),
        _id: existing._id,
        sizes,
        stock: totalStock,
        totalStock,
        updatedAt: new Date().toISOString(),
      };
      db.products[idx] = updated;
      await saveDb(env, db);
      return jsonResponse({ success: true, data: updated });
    }

    if (method === "DELETE") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const next = db.products.filter((p) => p._id !== id);
      if (next.length === db.products.length) {
        return jsonResponse({ success: false, message: "Product not found" }, 404);
      }
      db.products = next;
      await saveDb(env, db);
      return jsonResponse({ success: true });
    }
  }

  // Categories
  if (resource === "categories" && !id) {
    const db = await getDb(env);
    if (method === "GET") {
      return jsonResponse({ success: true, data: db.categories });
    }
    if (method === "POST") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const body = await parseJsonBody(request);
      const name = String(body?.name || "").trim();
      const photo = String(body?.photo || "").trim();
      if (!name || !photo) {
        return jsonResponse({ success: false, message: "Invalid category" }, 400);
      }
      const cat: Category = {
        _id: generateObjectId(),
        name,
        extra: String(body?.extra || ""),
        photo,
        isTop: body?.isTop !== false,
      };
      db.categories.push(cat);
      await saveDb(env, db);
      return jsonResponse({ success: true, data: cat }, 201);
    }
  }

  // Orders
  if (resource === "orders" && !id) {
    const db = await getDb(env);
    if (method === "GET") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const sorted = [...db.orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return jsonResponse({ success: true, data: sorted });
    }
    if (method === "POST") {
      const body = await parseJsonBody(request);
      if (!body) {
        return jsonResponse(
          { success: false, message: "Please fill all required order fields" },
          400
        );
      }
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      const division = String(body.division || "").trim();
      const district = String(body.district || "").trim();
      const upazila = String(body.upazila || "").trim();
      const address = String(body.address || "").trim();
      const paymentMethod = body.paymentMethod === "bkash" ? "bkash" : body.paymentMethod === "cod" ? "cod" : null;
      const shipping = Number(body.shipping);
      const totalPrice = Number(body.totalPrice);
      const rawProducts = Array.isArray(body.products) ? body.products : [];

      if (
        !name ||
        phone.length < 6 ||
        !division ||
        !district ||
        !upazila ||
        !address ||
        !paymentMethod ||
        Number.isNaN(shipping) ||
        shipping < 0 ||
        Number.isNaN(totalPrice) ||
        totalPrice < 0 ||
        rawProducts.length === 0
      ) {
        return jsonResponse(
          { success: false, message: "Please fill all required order fields" },
          400
        );
      }

      const transactionId = body.transactionId ? String(body.transactionId) : undefined;
      if (paymentMethod === "bkash" && !transactionId?.trim()) {
        return jsonResponse(
          { success: false, message: "bKash Transaction ID (TrxID) is required" },
          400
        );
      }

      const products = rawProducts.map((item) => {
        const obj = item as Record<string, unknown>;
        return {
          productId: String(obj.productId || ""),
          name: String(obj.name || ""),
          quantity: Math.max(1, Math.floor(Number(obj.quantity) || 1)),
          price: Math.max(0, Number(obj.price) || 0),
          size: String(obj.size || ""),
          photo: String(obj.photo || ""),
          category: obj.category ? String(obj.category) : undefined,
        };
      });

      const subtotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0);
      for (const item of products) {
        const product = db.products.find((p) => p._id === item.productId);
        if (product) {
          product.orderCount = (product.orderCount || 0) + item.quantity;
          const sizeObj = product.sizes.find((s) => s.size === item.size);
          if (sizeObj) {
            sizeObj.stock = Math.max(0, sizeObj.stock - item.quantity);
          }
          product.stock = product.sizes.reduce((acc, s) => acc + s.stock, 0);
          product.totalStock = product.stock;
        }
      }

      const couponCode = body.couponCode ? String(body.couponCode) : undefined;
      if (couponCode) {
        const cpn = db.coupons.find(
          (c) => c.code.toUpperCase() === couponCode.toUpperCase()
        );
        if (cpn) cpn.usedCount += 1;
      }

      const order: Order = {
        _id: generateObjectId(),
        orderNumber: `STL-${Date.now().toString().slice(-6)}`,
        name,
        phone,
        alterPhone: body.alterPhone ? String(body.alterPhone) : undefined,
        division,
        district,
        upazila,
        address,
        note: body.note ? String(body.note) : undefined,
        products,
        subtotal,
        shipping,
        discountAmount: Number(body.discountAmount) || 0,
        couponCode,
        bkashDiscountType: body.bkashDiscountType
          ? String(body.bkashDiscountType)
          : undefined,
        bkashDiscountValue:
          body.bkashDiscountValue != null ? Number(body.bkashDiscountValue) : undefined,
        bkashDiscountAmount: Number(body.bkashDiscountAmount) || 0,
        totalPrice,
        paymentMethod,
        transactionId,
        senderBkashNumber: body.senderBkashNumber
          ? String(body.senderBkashNumber)
          : undefined,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      await saveDb(env, db);
      return jsonResponse(
        { success: true, message: "Order placed successfully!", data: order },
        201
      );
    }
  }

  if (resource === "orders" && id && method === "PATCH") {
    if (!(await getAdminSession(request, env))) return unauthorizedResponse();
    const body = await parseJsonBody(request);
    const status = String(body?.status || "") as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      return jsonResponse({ success: false, message: "Invalid status" }, 400);
    }
    const db = await getDb(env);
    const order = db.orders.find((o) => o._id === id);
    if (!order) {
      return jsonResponse({ success: false, message: "Order not found" }, 404);
    }
    order.status = status;
    await saveDb(env, db);
    return jsonResponse({ success: true, data: order });
  }

  // Coupons
  if (resource === "coupon") {
    const db = await getDb(env);
    if (id === "validate" && method === "POST") {
      const body = await parseJsonBody(request);
      const normalized = String(body?.code || "").trim().toUpperCase();
      const cartTotal = Number(body?.cartTotal || 0);
      const coupon = db.coupons.find(
        (c) => c.code.toUpperCase() === normalized && c.isActive
      );
      if (!coupon) {
        return jsonResponse(
          { success: false, message: "Invalid or expired coupon code" },
          400
        );
      }
      if (cartTotal < coupon.minOrderAmount) {
        return jsonResponse(
          {
            success: false,
            message: `Minimum order of ৳${coupon.minOrderAmount} required for this coupon`,
          },
          400
        );
      }
      let discountAmount =
        coupon.discountType === "percentage"
          ? Math.round((cartTotal * coupon.discountValue) / 100)
          : coupon.discountValue;
      if (coupon.maxDiscountAmount > 0) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
      }
      discountAmount = Math.min(cartTotal, discountAmount);
      return jsonResponse({
        success: true,
        data: {
          code: coupon.code,
          discountAmount,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
        },
      });
    }

    if (!id) {
      if (method === "GET") {
        if (!(await getAdminSession(request, env))) return unauthorizedResponse();
        return jsonResponse({ success: true, data: db.coupons });
      }
      if (method === "POST") {
        if (!(await getAdminSession(request, env))) return unauthorizedResponse();
        const body = await parseJsonBody(request);
        const code = String(body?.code || "").trim().toUpperCase();
        const discountType =
          body?.discountType === "fixed" ? "fixed" : body?.discountType === "percentage" ? "percentage" : null;
        const discountValue = Number(body?.discountValue);
        if (code.length < 2 || !discountType || !(discountValue > 0)) {
          return jsonResponse({ success: false, message: "Invalid coupon data" }, 400);
        }
        const coupon: Coupon = {
          _id: generateObjectId(),
          code,
          discountType,
          discountValue,
          minOrderAmount: Math.max(0, Number(body?.minOrderAmount) || 0),
          maxDiscountAmount: Math.max(0, Number(body?.maxDiscountAmount) || 0),
          isActive: body?.isActive !== false,
          usedCount: 0,
          createdAt: new Date().toISOString(),
        };
        db.coupons.unshift(coupon);
        await saveDb(env, db);
        return jsonResponse({ success: true, data: coupon }, 201);
      }
    }

    if (id && method === "PUT") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const body = await parseJsonBody(request);
      if (!body) {
        return jsonResponse({ success: false, message: "Invalid JSON payload" }, 400);
      }
      const idx = db.coupons.findIndex((c) => c._id === id);
      if (idx === -1) {
        return jsonResponse({ success: false, message: "Coupon not found" }, 404);
      }
      db.coupons[idx] = {
        ...db.coupons[idx],
        ...(body as Partial<Coupon>),
        _id: db.coupons[idx]._id,
      };
      await saveDb(env, db);
      return jsonResponse({ success: true, data: db.coupons[idx] });
    }

    if (id && method === "DELETE") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const next = db.coupons.filter((c) => c._id !== id);
      if (next.length === db.coupons.length) {
        return jsonResponse({ success: false, message: "Coupon not found" }, 404);
      }
      db.coupons = next;
      await saveDb(env, db);
      return jsonResponse({ success: true });
    }
  }

  // Settings
  if (resource === "settings" && !id) {
    const db = await getDb(env);
    if (method === "GET") {
      return jsonResponse({
        success: true,
        data: {
          paymentSettings: db.paymentSettings || PAYMENT_SETTINGS,
          webSettings: db.webSettings || WEB_SETTINGS,
        },
      });
    }
    if (method === "PUT") {
      if (!(await getAdminSession(request, env))) return unauthorizedResponse();
      const body = await parseJsonBody(request);
      if (body?.paymentSettings && typeof body.paymentSettings === "object") {
        db.paymentSettings = {
          ...(db.paymentSettings || PAYMENT_SETTINGS),
          ...(body.paymentSettings as Record<string, unknown>),
        };
      }
      if (body?.webSettings && typeof body.webSettings === "object") {
        db.webSettings = {
          ...(db.webSettings || WEB_SETTINGS),
          ...(body.webSettings as Record<string, unknown>),
        };
      }
      await saveDb(env, db);
      return jsonResponse({
        success: true,
        data: { paymentSettings: db.paymentSettings, webSettings: db.webSettings },
      });
    }
  }

  // Visitor stats
  if (resource === "visitor" && !id && method === "GET") {
    const db = await getDb(env);
    const visitorId = request.headers.get("x-visitor-id") || undefined;
    if (visitorId && !db.visitorStats.visitorIds.includes(visitorId)) {
      db.visitorStats.visitorIds.push(visitorId);
      if (db.visitorStats.visitorIds.length > 5000) {
        db.visitorStats.visitorIds = db.visitorStats.visitorIds.slice(-5000);
      }
      db.visitorStats.totalCount += 1;
      db.visitorStats.todaysCount += 1;
      await saveDb(env, db);
    }
    return jsonResponse({
      success: true,
      statusCode: 200,
      message: "Unique visitor count fetched",
      data: {
        totalCount: db.visitorStats.totalCount,
        todaysCount: db.visitorStats.todaysCount,
        count: db.visitorStats.totalCount,
      },
    });
  }

  // Meta CAPI stub
  if (resource === "meta-capi" && !id && method === "POST") {
    const body = await parseJsonBody(request);
    if (!body) {
      return jsonResponse({ success: false }, 400);
    }
    return jsonResponse({
      success: true,
      received: String(body.event_name || "unknown"),
    });
  }

  return jsonResponse({ success: false, message: "Not Found" }, 404);
}
