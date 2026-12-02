"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PAYMENT_SETTINGS } from "@/lib/constants";
import type {
  Category,
  Coupon,
  Order,
  OrderStatus,
  PaymentSettings,
  Product,
} from "@/lib/types";

type AdminTab = "overview" | "orders" | "products" | "coupons" | "settings";

export default function AdminDashboardPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState("admin");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [visitorCount, setVisitorCount] = useState<number>(8534);
  const [paymentSettings, setPaymentSettings] =
    useState<PaymentSettings>(PAYMENT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "STREETCORE",
    photoUrl: "",
    mStock: "10",
    lStock: "10",
    xlStock: "10",
    isNewRelease: false,
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: "10",
    minOrderAmount: "0",
    maxDiscountAmount: "500",
  });

  const [trackingDrafts, setTrackingDrafts] = useState<
    Record<string, { courierName: string; trackingCode: string; trackingNote: string }>
  >({});

  const handleSessionExpired = () => {
    setAuthenticated(false);
    setOrders([]);
    setCoupons([]);
    toast.error("Admin session expired. Please sign in again.");
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pResp, cResp, oResp, cpResp, sResp, vResp] = await Promise.all([
        fetch("/api/products?limit=100"),
        fetch("/api/categories"),
        fetch("/api/orders"),
        fetch("/api/coupon"),
        fetch("/api/settings"),
        fetch("/api/visitor"),
      ]);
      if (oResp.status === 401 || cpResp.status === 401) {
        handleSessionExpired();
        return;
      }
      const [pRes, cRes, oRes, cpRes, sRes, vRes] = await Promise.all([
        pResp.json(),
        cResp.json(),
        oResp.json(),
        cpResp.json(),
        sResp.json(),
        vResp.json(),
      ]);
      setProducts(pRes?.data || []);
      setCategories(cRes?.data || []);
      setOrders(oRes?.data || []);
      setCoupons(cpRes?.data || []);
      if (sRes?.data?.paymentSettings) {
        setPaymentSettings(sRes.data.paymentSettings);
      }
      if (vRes?.data?.totalCount) {
        setVisitorCount(vRes.data.totalCount);
      }
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const json = await res.json();
        if (cancelled) return;
        if (res.ok && json?.authenticated) {
          setAuthenticated(true);
          setAdminUser(json.user || "admin");
          await loadAll();
        } else {
          setAuthenticated(false);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
          setLoading(false);
        }
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    }
    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginUsername.trim() || !loginPassword) {
      setLoginError("Username and password are required");
      return;
    }
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        const msg = json?.message || "Invalid username or password";
        setLoginError(msg);
        toast.error(msg);
        return;
      }
      setAuthenticated(true);
      setAdminUser(json.user || "admin");
      setLoginPassword("");
      toast.success("Signed in to STL WEAR Admin");
      await loadAll();
    } catch {
      setLoginError("Unable to reach authentication server");
      toast.error("Login request failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Clear local UI state even if request fails
    }
    setAuthenticated(false);
    setOrders([]);
    setCoupons([]);
    setLoginPassword("");
    toast.success("Signed out");
  };

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? json.data || { ...o, status } : o))
      );
      toast.success(`Order status updated to ${status}`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  const handleSaveTracking = async (order: Order) => {
    const draft = trackingDrafts[order._id] || {
      courierName: order.courierName || "",
      trackingCode: order.trackingCode || "",
      trackingNote: order.trackingNote || "",
    };
    try {
      const res = await fetch(`/api/orders/${order._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courierName: draft.courierName,
          trackingCode: draft.trackingCode,
          trackingNote: draft.trackingNote,
        }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message);
      if (json?.data) {
        setOrders((prev) => prev.map((o) => (o._id === order._id ? json.data : o)));
      }
      toast.success("Courier & tracking details updated for customer");
    } catch {
      toast.error("Failed to update tracking details");
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name.trim() || !newProduct.price) {
      toast.error("Product name and price are required");
      return;
    }
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProduct.name.trim().toUpperCase(),
          price: Number(newProduct.price),
          oldPrice: newProduct.oldPrice ? Number(newProduct.oldPrice) : null,
          category: newProduct.category,
          photo: [
            newProduct.photoUrl.trim() ||
              "https://pub-635ad572cb6242e8ad2fadce14424873.r2.dev/uploads/1790154089942-847990627-nike_3.webp",
          ],
          details:
            "<p><strong>STL WEAR</strong> Premium ~220 GSM 100% Organic Fine Cotton Oversized Drop Shoulder T-Shirt.</p>",
          sizes: [
            { size: "M", stock: Number(newProduct.mStock) || 0 },
            { size: "L", stock: Number(newProduct.lStock) || 0 },
            { size: "XL", stock: Number(newProduct.xlStock) || 0 },
          ],
          isNewRelease: newProduct.isNewRelease,
        }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setProducts((prev) => [json.data, ...prev]);
      setNewProduct({
        name: "",
        price: "",
        oldPrice: "",
        category: "STREETCORE",
        photoUrl: "",
        mStock: "10",
        lStock: "10",
        xlStock: "10",
        isNewRelease: false,
      });
      toast.success("Product created successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create product");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCoupon.code.trim().toUpperCase(),
          discountType: newCoupon.discountType,
          discountValue: Number(newCoupon.discountValue),
          minOrderAmount: Number(newCoupon.minOrderAmount) || 0,
          maxDiscountAmount: Number(newCoupon.maxDiscountAmount) || 0,
          isActive: true,
        }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setCoupons((prev) => [json.data, ...prev]);
      setNewCoupon({
        code: "",
        discountType: "percentage",
        discountValue: "10",
        minOrderAmount: "0",
        maxDiscountAmount: "500",
      });
      toast.success("Coupon created");
    } catch {
      toast.error("Failed to create coupon");
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    try {
      const res = await fetch(`/api/coupon/${coupon._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error();
      setCoupons((prev) =>
        prev.map((c) =>
          c._id === coupon._id ? { ...c, isActive: !c.isActive } : c
        )
      );
      toast.success("Coupon updated");
    } catch {
      toast.error("Failed to update coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      const res = await fetch(`/api/coupon/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error();
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      toast.success("Coupon deleted");
    } catch {
      toast.error("Failed to delete coupon");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentSettings }),
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!res.ok) throw new Error();
      toast.success("Payment & delivery settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "orders", label: `Orders (${orders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: "products", label: `Products (${products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: "coupons", label: `Coupons (${coupons.length})`, icon: <Tag className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <>
      {authChecking ? (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-3 text-neutral-600">
            <span className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full" />
            <span className="text-sm font-medium">Verifying admin session...</span>
          </div>
        </div>
      ) : !authenticated ? (
        <div className="min-h-screen bg-neutral-50 flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <Image
                src="/stl-wear-brand-logo.png"
                alt="STL WEAR"
                width={120}
                height={88}
                className="h-14 w-auto object-contain"
                priority
              />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Restricted Admin Access</span>
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
                  Admin Panel Sign In
                </h1>
                <p className="text-xs sm:text-sm text-neutral-500 mt-1">
                  Enter your administrator credentials to manage STL WEAR.
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold text-neutral-700 uppercase tracking-wide"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="pl-9 h-11"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-neutral-700 uppercase tracking-wide"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="pl-9 pr-10 h-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                  {loginError}
                </div>
              )}

              <Button
                type="submit"
                disabled={loggingIn}
                className="w-full h-11 bg-black hover:bg-neutral-800 text-white font-semibold cursor-pointer"
              >
                {loggingIn ? "Signing In..." : "Sign In"}
              </Button>
            </form>

            <div className="pt-2 border-t border-neutral-100 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-black transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Storefront</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-neutral-50">
          {/* Top Admin Header */}
          <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 px-4 sm:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-lg tracking-tight text-neutral-900">
                STL WEAR Admin
              </span>
              <span className="hidden sm:inline-block text-xs px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 font-medium">
                Signed in as {adminUser}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-black"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back to Storefront</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 text-xs sm:text-sm font-semibold text-neutral-800 hover:bg-neutral-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                tab === item.id
                  ? "bg-black text-white border-black shadow-sm"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-black"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-12 text-center text-neutral-500 text-sm">
            Loading dashboard data...
          </div>
        ) : (
          <>
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                    <p className="text-xs font-medium text-neutral-500 uppercase">
                      Total Revenue
                    </p>
                    <p className="text-2xl font-extrabold text-neutral-900 mt-1">
                      ৳ {totalRevenue.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                    <p className="text-xs font-medium text-neutral-500 uppercase">
                      Total Orders
                    </p>
                    <p className="text-2xl font-extrabold text-neutral-900 mt-1">
                      {orders.length}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                    <p className="text-xs font-medium text-neutral-500 uppercase">
                      Catalog Products
                    </p>
                    <p className="text-2xl font-extrabold text-neutral-900 mt-1">
                      {products.length}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                    <p className="text-xs font-medium text-neutral-500 uppercase flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" /> Unique Visitors
                    </p>
                    <p className="text-2xl font-extrabold text-neutral-900 mt-1">
                      {visitorCount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
                  <h2 className="text-lg font-bold text-neutral-900 mb-4">
                    Recent Orders
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-neutral-500">
                      No orders placed yet. Place a test order from Checkout to view it here.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead>
                          <tr className="border-b border-neutral-200 text-neutral-500">
                            <th className="py-2 pr-4">Order</th>
                            <th className="py-2 pr-4">Customer</th>
                            <th className="py-2 pr-4">Payment</th>
                            <th className="py-2 pr-4">Total</th>
                            <th className="py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {orders.slice(0, 6).map((o) => (
                            <tr key={o._id}>
                              <td className="py-2.5 pr-4 font-mono font-semibold">
                                {o.orderNumber}
                              </td>
                              <td className="py-2.5 pr-4">
                                {o.name} ({o.phone})
                              </td>
                              <td className="py-2.5 pr-4 uppercase text-xs font-semibold">
                                {o.paymentMethod}
                                {o.transactionId ? ` · ${o.transactionId}` : ""}
                              </td>
                              <td className="py-2.5 pr-4 font-bold">
                                ৳ {o.totalPrice}
                              </td>
                              <td className="py-2.5 capitalize">{o.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "orders" && (
              <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-neutral-900">All Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-neutral-500">No orders yet.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="p-4 rounded-xl border border-neutral-200 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-bold text-neutral-900">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-neutral-500 ml-3">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatus(
                                order._id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold bg-neutral-50 cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-neutral-600">
                          <div>
                            <p className="font-semibold text-neutral-900">
                              {order.name} · {order.phone}
                            </p>
                            <p>
                              {order.address}, {order.upazila}, {order.district},{" "}
                              {order.division}
                            </p>
                            {order.note && (
                              <p className="text-neutral-500 mt-1">
                                Note: {order.note}
                              </p>
                            )}
                          </div>
                          <div className="md:text-right">
                            <p className="uppercase font-semibold text-neutral-900">
                              Payment: {order.paymentMethod}
                              {order.transactionId && ` (TrxID: ${order.transactionId})`}
                            </p>
                            <p>
                              Shipping: ৳{order.shipping} · Total:{" "}
                              <strong className="text-neutral-900">
                                ৳{order.totalPrice}
                              </strong>
                            </p>
                          </div>
                        </div>

                        {/* Courier & Live Customer Tracking Update */}
                        <div className="pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                          <Input
                            placeholder="Courier (e.g. Steadfast)"
                            value={
                              trackingDrafts[order._id]?.courierName ??
                              order.courierName ??
                              ""
                            }
                            onChange={(e) =>
                              setTrackingDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  courierName: e.target.value,
                                  trackingCode:
                                    prev[order._id]?.trackingCode ??
                                    order.trackingCode ??
                                    "",
                                  trackingNote:
                                    prev[order._id]?.trackingNote ??
                                    order.trackingNote ??
                                    "",
                                },
                              }))
                            }
                            className="h-9 text-xs"
                          />
                          <Input
                            placeholder="Tracking Code"
                            value={
                              trackingDrafts[order._id]?.trackingCode ??
                              order.trackingCode ??
                              ""
                            }
                            onChange={(e) =>
                              setTrackingDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  courierName:
                                    prev[order._id]?.courierName ??
                                    order.courierName ??
                                    "",
                                  trackingCode: e.target.value,
                                  trackingNote:
                                    prev[order._id]?.trackingNote ??
                                    order.trackingNote ??
                                    "",
                                },
                              }))
                            }
                            className="h-9 text-xs font-mono"
                          />
                          <Input
                            placeholder="Customer Status Note / Location"
                            value={
                              trackingDrafts[order._id]?.trackingNote ??
                              order.trackingNote ??
                              ""
                            }
                            onChange={(e) =>
                              setTrackingDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  courierName:
                                    prev[order._id]?.courierName ??
                                    order.courierName ??
                                    "",
                                  trackingCode:
                                    prev[order._id]?.trackingCode ??
                                    order.trackingCode ??
                                    "",
                                  trackingNote: e.target.value,
                                },
                              }))
                            }
                            className="h-9 text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleSaveTracking(order)}
                            className="h-9 text-xs font-semibold cursor-pointer"
                          >
                            Save Tracking
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "products" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddProduct}
                  className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4"
                >
                  <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                    <Plus className="w-5 h-5" /> Add New Product
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <Input
                      placeholder="Product Name"
                      value={newProduct.name}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, name: e.target.value }))
                      }
                      required
                    />
                    <Input
                      type="number"
                      placeholder="Price (BDT)"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, price: e.target.value }))
                      }
                      required
                    />
                    <Input
                      type="number"
                      placeholder="Old Price (Optional)"
                      value={newProduct.oldPrice}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, oldPrice: e.target.value }))
                      }
                    />
                    <select
                      value={newProduct.category}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, category: e.target.value }))
                      }
                      className="h-9 px-3 rounded-md border border-neutral-200 text-sm bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                    <Input
                      placeholder="Image URL (R2 / HTTPS)"
                      value={newProduct.photoUrl}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, photoUrl: e.target.value }))
                      }
                      className="sm:col-span-2"
                    />
                    <label className="flex items-center gap-2 text-sm text-neutral-700">
                      <input
                        type="checkbox"
                        checked={newProduct.isNewRelease}
                        onChange={(e) =>
                          setNewProduct((p) => ({
                            ...p,
                            isNewRelease: e.target.checked,
                          }))
                        }
                      />
                      Mark as New Release
                    </label>
                    <Button type="submit" className="bg-black text-white hover:bg-neutral-800">
                      Create Product
                    </Button>
                  </div>
                </form>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
                  <h2 className="text-lg font-bold text-neutral-900 mb-4">
                    Catalog ({products.length})
                  </h2>
                  <div className="divide-y divide-neutral-100">
                    {products.map((product) => (
                      <div
                        key={product._id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
                            <Image
                              src={product.photo?.[0] || ""}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-neutral-900 truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-neutral-500">
                              {product.category} · ৳{product.price} · Stock:{" "}
                              {product.totalStock}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product._id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "coupons" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddCoupon}
                  className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4"
                >
                  <h2 className="text-lg font-bold text-neutral-900">Create Coupon</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <Input
                      placeholder="Code (e.g. EID20)"
                      value={newCoupon.code}
                      onChange={(e) =>
                        setNewCoupon((c) => ({ ...c, code: e.target.value }))
                      }
                      required
                    />
                    <select
                      value={newCoupon.discountType}
                      onChange={(e) =>
                        setNewCoupon((c) => ({
                          ...c,
                          discountType: e.target.value as "percentage" | "fixed",
                        }))
                      }
                      className="h-9 px-3 rounded-md border border-neutral-200 text-sm bg-white"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed (৳)</option>
                    </select>
                    <Input
                      type="number"
                      placeholder="Discount Value"
                      value={newCoupon.discountValue}
                      onChange={(e) =>
                        setNewCoupon((c) => ({ ...c, discountValue: e.target.value }))
                      }
                      required
                    />
                    <Input
                      type="number"
                      placeholder="Min Order (৳)"
                      value={newCoupon.minOrderAmount}
                      onChange={(e) =>
                        setNewCoupon((c) => ({ ...c, minOrderAmount: e.target.value }))
                      }
                    />
                    <Button type="submit" className="bg-black text-white hover:bg-neutral-800">
                      Add Coupon
                    </Button>
                  </div>
                </form>

                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-3">
                  <h2 className="text-lg font-bold text-neutral-900">
                    Coupons ({coupons.length})
                  </h2>
                  {coupons.map((c) => (
                    <div
                      key={c._id}
                      className="p-3.5 rounded-xl border border-neutral-200 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <span className="font-mono font-bold text-neutral-900">
                          {c.code}
                        </span>
                        <span className="text-xs text-neutral-600 ml-3">
                          {c.discountType === "percentage"
                            ? `${c.discountValue}% off`
                            : `৳${c.discountValue} off`}{" "}
                          · Min ৳{c.minOrderAmount} · Used: {c.usedCount}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleCoupon(c)}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(c._id)}
                          className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "settings" && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4 max-w-2xl"
              >
                <h2 className="text-lg font-bold text-neutral-900">
                  Payment & Delivery Configuration
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      bKash Merchant Number
                    </label>
                    <Input
                      value={paymentSettings.bkashNumber}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          bkashNumber: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      bKash Discount (%)
                    </label>
                    <Input
                      type="number"
                      value={paymentSettings.bkashDiscountValue}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          bkashDiscountValue: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      Free Delivery Minimum (৳)
                    </label>
                    <Input
                      type="number"
                      value={paymentSettings.freeDeliveryMinAmount}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          freeDeliveryMinAmount: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      Dhaka City Delivery (৳)
                    </label>
                    <Input
                      type="number"
                      value={paymentSettings.deliveryChargeDhakaCity}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          deliveryChargeDhakaCity: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      Dhaka Sub Delivery (৳)
                    </label>
                    <Input
                      type="number"
                      value={paymentSettings.deliveryChargeDhakaSub}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          deliveryChargeDhakaSub: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      Outside Dhaka Delivery (৳)
                    </label>
                    <Input
                      type="number"
                      value={paymentSettings.deliveryChargeOutside}
                      onChange={(e) =>
                        setPaymentSettings((s) => ({
                          ...s,
                          deliveryChargeOutside: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                </div>
                <Button type="submit" className="bg-black text-white hover:bg-neutral-800">
                  Save Settings
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
      )}
    </>
  );
}
