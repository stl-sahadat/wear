"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { OrderTrackerCard } from "@/components/OrderTrackerCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { BANGLADESH_LOCATIONS } from "@/lib/constants";
import type { Order } from "@/lib/types";

type AccountTab = "orders" | "profile";

export default function CustomerAccountPage() {
  const router = useRouter();
  const { customer, loading, setCustomer, logoutCustomer } = useCustomerAuth();

  const [tab, setTab] = useState<AccountTab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    division: "",
    district: "",
    upazila: "",
    address: "",
  });

  useEffect(() => {
    if (!loading && !customer) {
      router.replace("/login");
    }
  }, [loading, customer, router]);

  useEffect(() => {
    if (customer) {
      setProfileForm({
        name: customer.name || "",
        email: customer.email || "",
        division: customer.division || "",
        district: customer.district || "",
        upazila: customer.upazila || "",
        address: customer.address || "",
      });
    }
  }, [customer]);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch("/api/customer/orders", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const json = await res.json();
      if (res.ok && Array.isArray(json?.data)) {
        setOrders(json.data);
      }
    } catch {
      toast.error("Failed to fetch your orders");
    } finally {
      setOrdersLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (customer) {
      fetchOrders();
    }
  }, [customer, fetchOrders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to update profile");
      }
      setCustomer(json.data);
      toast.success("Profile and delivery address saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading || !customer) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-neutral-50">
        <div className="flex flex-col items-center gap-3 text-neutral-600">
          <span className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full" />
          <span className="text-sm font-medium">Loading your STL WEAR account...</span>
        </div>
      </div>
    );
  }

  const activeCount = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed" || o.status === "shipped"
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;

  return (
    <div className="min-h-[80vh] bg-neutral-50 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center font-extrabold text-lg shrink-0">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900">
                {customer.name}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500">
                {customer.phone}
                {customer.email ? ` · ${customer.email}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/products">
              <Button variant="outline" className="cursor-pointer">
                <ShoppingBag className="w-4 h-4 mr-1.5" />
                Shop Store
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                await logoutCustomer();
                toast.success("Signed out");
                router.push("/");
              }}
              className="cursor-pointer text-rose-700 border-rose-200 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <p className="text-[11px] sm:text-xs font-semibold uppercase text-neutral-500">
              Total Orders
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-neutral-900 mt-1">
              {orders.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <p className="text-[11px] sm:text-xs font-semibold uppercase text-neutral-500">
              In Progress
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-neutral-900 mt-1">
              {activeCount}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <p className="text-[11px] sm:text-xs font-semibold uppercase text-neutral-500">
              Delivered
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-neutral-900 mt-1">
              {deliveredCount}
            </p>
          </div>
        </div>

        {/* Portal Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("orders")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                tab === "orders"
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-black"
              }`}
            >
              <Package className="w-4 h-4" />
              <span>My Orders ({orders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("profile")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                tab === "profile"
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-black"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile & Address</span>
            </button>
          </div>

          {tab === "orders" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fetchOrders}
              className="cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Refresh Status
            </Button>
          )}
        </div>

        {/* Orders View */}
        {tab === "orders" && (
          <div className="space-y-4">
            {ordersLoading ? (
              <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
                Loading your order status updates...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-10 text-center space-y-4">
                <Package className="w-10 h-10 text-neutral-300 mx-auto" />
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">No Orders Yet</h2>
                  <p className="text-xs sm:text-sm text-neutral-500 mt-1">
                    আপনি এই ফোন নম্বর ({customer.phone}) দিয়ে এখনো কোনো অর্ডার করেননি।
                  </p>
                </div>
                <Link href="/products" className="inline-block">
                  <Button className="bg-black text-white hover:bg-neutral-800 cursor-pointer">
                    Explore Collection
                  </Button>
                </Link>
              </div>
            ) : (
              orders.map((order) => <OrderTrackerCard key={order._id} order={order} />)
            )}
          </div>
        )}

        {/* Profile & Saved Delivery Address View */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 max-w-2xl"
          >
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
              <MapPin className="w-4 h-4 text-neutral-700" />
              <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                Profile & Default Delivery Address
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Full Name
                </label>
                <Input
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Phone Number (Primary)
                </label>
                <Input value={customer.phone} disabled className="bg-neutral-100" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Division
                </label>
                <select
                  value={profileForm.division}
                  onChange={(e) =>
                    setProfileForm((p) => ({
                      ...p,
                      division: e.target.value,
                      district: "",
                    }))
                  }
                  className="w-full h-10 px-3 rounded-md border border-neutral-200 bg-white text-sm"
                >
                  <option value="">Select Division</option>
                  {Object.keys(BANGLADESH_LOCATIONS).map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  District / Area
                </label>
                <select
                  value={profileForm.district}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, district: e.target.value }))
                  }
                  disabled={!profileForm.division}
                  className="w-full h-10 px-3 rounded-md border border-neutral-200 bg-white text-sm disabled:bg-neutral-100"
                >
                  <option value="">Select District</option>
                  {profileForm.division &&
                    Object.keys(
                      BANGLADESH_LOCATIONS[profileForm.division]?.districts || {}
                    ).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Upazila / Thana
                </label>
                <Input
                  value={profileForm.upazila}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, upazila: e.target.value }))
                  }
                  placeholder="e.g. Barura"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Full Street Address
              </label>
              <Input
                value={profileForm.address}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="House, road, area details"
              />
            </div>

            <Button
              type="submit"
              disabled={savingProfile}
              className="bg-black text-white hover:bg-neutral-800 cursor-pointer"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
