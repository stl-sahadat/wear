import seedJson from "../../data/seed.json";
import { PAYMENT_SETTINGS, WEB_SETTINGS } from "./constants";
import type {
  Category,
  Coupon,
  HeroSlide,
  PaymentSettings,
  Product,
  StoreDatabase,
  WebSettings,
} from "./types";

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  category?: string;
  sortBy?: "createdAt" | "price" | "name";
  sortOrder?: "asc" | "desc";
  newReleasesOnly?: boolean;
}

export function getSeedDatabase(): StoreDatabase {
  const raw = seedJson as unknown as Partial<StoreDatabase>;
  return {
    products: Array.isArray(raw.products) ? raw.products : [],
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    heroSlides: Array.isArray(raw.heroSlides) ? raw.heroSlides : [],
    orders: Array.isArray(raw.orders) ? raw.orders : [],
    coupons: Array.isArray(raw.coupons) ? (raw.coupons as Coupon[]) : [],
    visitorStats: raw.visitorStats || {
      totalCount: 8534,
      todaysCount: 4,
      visitorIds: [],
    },
    paymentSettings: raw.paymentSettings || PAYMENT_SETTINGS,
    webSettings: raw.webSettings || WEB_SETTINGS,
  };
}

export function getSeedHeroSlides(): HeroSlide[] {
  return getSeedDatabase().heroSlides.filter((s) => s.isActive !== false);
}

export function getSeedCategories(): Category[] {
  return getSeedDatabase().categories;
}

export function getSeedProducts(params: ProductQueryParams = {}) {
  const db = getSeedDatabase();
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));
  const search = (params.searchTerm || "").trim().toLowerCase();
  const category = (params.category || "").trim().toLowerCase();
  const sortBy = params.sortBy || "createdAt";
  const sortOrder = params.sortOrder || "desc";

  let items = [...db.products];

  if (params.newReleasesOnly) {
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
  const data = items.slice(start, start + limit);

  return {
    data,
    meta: { page, limit, total, totalPage },
  };
}

export function getSeedProductById(id: string): Product | null {
  return getSeedDatabase().products.find((p) => p._id === id) || null;
}

export function getSeedRelatedProducts(productId: string, limit = 8): Product[] {
  const db = getSeedDatabase();
  const current = db.products.find((p) => p._id === productId);
  const others = db.products.filter((p) => p._id !== productId);
  if (current) {
    others.sort((a, b) => {
      const aSame = a.category === current.category ? 0 : 1;
      const bSame = b.category === current.category ? 0 : 1;
      return aSame - bSame;
    });
  }
  return others.slice(0, limit);
}

export function getSeedPaymentSettings(): PaymentSettings {
  return getSeedDatabase().paymentSettings || PAYMENT_SETTINGS;
}

export function getSeedWebSettings(): WebSettings {
  return getSeedDatabase().webSettings || WEB_SETTINGS;
}
