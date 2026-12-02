export interface ProductSize {
  size: string;
  stock: number;
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  oldPrice?: number | null;
  basePrice?: number;
  storeDiscountApplied?: boolean;
  storeDiscountPercentage?: number;
  photo: string[];
  category: string;
  details: string;
  sizes: ProductSize[];
  stock: number;
  totalStock: number;
  isNewRelease?: boolean;
  orderCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  extra?: string;
  photo: string;
  isTop?: boolean;
}

export interface HeroSlide {
  _id?: string;
  id?: string | number;
  title: string;
  subtitle?: string;
  badge?: string;
  image: string;
  buttonText?: string;
  link?: string;
  order?: number;
  isActive?: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  photo: string;
  quantity: number;
  size: string;
  price: number;
  category?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  isActive: boolean;
  usedCount: number;
  createdAt: string;
}

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  message: string;
  timestamp: string;
  location?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  size: string;
  photo: string;
  category?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerId?: string;
  name: string;
  phone: string;
  alterPhone?: string;
  division: string;
  district: string;
  upazila: string;
  address: string;
  note?: string;
  products: OrderItem[];
  subtotal: number;
  shipping: number;
  discountAmount: number;
  couponCode?: string;
  bkashDiscountType?: string;
  bkashDiscountValue?: number;
  bkashDiscountAmount: number;
  totalPrice: number;
  paymentMethod: "cod" | "bkash";
  transactionId?: string;
  senderBkashNumber?: string;
  status: OrderStatus;
  courierName?: string;
  trackingCode?: string;
  trackingNote?: string;
  statusHistory?: OrderStatusHistoryItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface CustomerUser {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  passwordSalt: string;
  division?: string;
  district?: string;
  upazila?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCustomerProfile {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  division?: string;
  district?: string;
  upazila?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentSettings {
  bkashEnabled: boolean;
  bkashDiscountEnabled: boolean;
  bkashDiscountType: "percentage" | "fixed";
  bkashDiscountValue: number;
  bkashMaxDiscountAmount: number;
  bkashDiscountAllTime: boolean;
  bkashDiscountStartDate: string | null;
  bkashDiscountEndDate: string | null;
  bkashNumber: string;
  bkashQrCode: string;
  codEnabled: boolean;
  freeDeliveryEnabled: boolean;
  freeDeliveryMinAmount: number;
  deliveryChargeDhakaCity: number;
  deliveryChargeDhakaSub: number;
  deliveryChargeOutside: number;
  orderNotificationEmail: string;
}

export interface WebSettings {
  logo: string;
  footerLogo: string;
  adminLogo: string;
  favicon: string;
  siteName: string;
}

export interface VisitorStats {
  totalCount: number;
  todaysCount: number;
  visitorIds: string[];
}

export interface StoreDatabase {
  products: Product[];
  categories: Category[];
  heroSlides: HeroSlide[];
  orders: Order[];
  customers?: CustomerUser[];
  coupons: Coupon[];
  paymentSettings?: PaymentSettings;
  webSettings?: WebSettings;
  visitorStats: VisitorStats;
}
