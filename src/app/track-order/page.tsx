"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PackageSearch, Phone, Search } from "lucide-react";
import { toast } from "sonner";
import { OrderTrackerCard } from "@/components/OrderTrackerCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import type { Order } from "@/lib/types";

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const { customer } = useCustomerAuth();

  const initialOrder = searchParams.get("orderNumber") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [phone, setPhone] = useState(initialPhone);
  const [searching, setSearching] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const performLookup = useCallback(async (ord: string, ph: string) => {
    setErrorMsg("");
    if (!ord.trim() || ph.replace(/\D/g, "").length < 6) {
      setErrorMsg("Please enter both your Order ID and phone number");
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(ord.trim())}&phone=${encodeURIComponent(ph.trim())}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok || !json?.success || !json?.data) {
        setTrackedOrder(null);
        setErrorMsg(json?.message || "Order not found");
        return;
      }
      setTrackedOrder(json.data as Order);
    } catch {
      setErrorMsg("Unable to fetch tracking details");
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrder && initialPhone) {
      performLookup(initialOrder, initialPhone);
    }
  }, [initialOrder, initialPhone, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !phone.trim()) {
      toast.error("Order ID and phone number are required");
      return;
    }
    performLookup(orderNumber, phone);
  };

  return (
    <div className="min-h-[80vh] bg-neutral-50 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-black text-white mb-1">
            <PackageSearch className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            Track Your Order
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-lg mx-auto">
            অর্ডারের আইডি (যেমন STL-123456) এবং অর্ডারে দেওয়া মোবাইল নম্বর দিয়ে আপনার পণ্যের লাইভ অবস্থান দেখুন।
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-neutral-200 shadow-xs p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label
              htmlFor="track-order-id"
              className="block text-xs font-semibold text-neutral-700 mb-1"
            >
              Order ID
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="track-order-id"
                placeholder="STL-123456"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="pl-9 h-11 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="track-phone"
              className="block text-xs font-semibold text-neutral-700 mb-1"
            >
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="track-phone"
                type="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="pl-9 h-11"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={searching}
            className="h-11 bg-black text-white hover:bg-neutral-800 font-semibold cursor-pointer"
          >
            {searching ? "Searching..." : "Track Order"}
          </Button>
        </form>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 text-center">
            {errorMsg}
          </div>
        )}

        {trackedOrder && <OrderTrackerCard order={trackedOrder} />}

        <div className="text-center text-xs sm:text-sm text-neutral-500">
          {customer ? (
            <Link href="/account" className="font-semibold text-black hover:underline">
              Signed in as {customer.name} — View all orders in My Account Portal
            </Link>
          ) : (
            <span>
              সব অর্ডার একসাথে দেখতে চাইলে{" "}
              <Link href="/login" className="font-semibold text-black hover:underline">
                Sign In
              </Link>{" "}
              অথবা{" "}
              <Link href="/register" className="font-semibold text-black hover:underline">
                Sign Up
              </Link>{" "}
              করুন।
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center text-sm text-neutral-500">
          Loading tracker...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
