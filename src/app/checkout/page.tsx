"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  CircleCheckBig,
  Copy,
  CreditCard,
  FileText,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  QrCode,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { BANGLADESH_LOCATIONS, PAYMENT_SETTINGS } from "@/lib/constants";
import type { PaymentSettings } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const { customer } = useCustomerAuth();

  const [shipping, setShipping] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");
  const [placedOrderPhone, setPlacedOrderPhone] = useState("");
  const [settings, setSettings] = useState<PaymentSettings>(PAYMENT_SETTINGS);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    alterPhone: "",
    division: "",
    district: "",
    upazila: "",
    address: "",
  });
  const [orderNote, setOrderNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash">("cod");
  const [transactionId, setTransactionId] = useState("");
  const [senderBkashNumber, setSenderBkashNumber] = useState("");
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponType, setCouponType] = useState<string | null>(null);
  const [couponValue, setCouponValue] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponApplied, setCouponApplied] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.paymentSettings) {
          setSettings(res.data.paymentSettings);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!customer) return;
    setForm((prev) => ({
      name: prev.name || customer.name || "",
      phone: prev.phone || customer.phone || "",
      alterPhone: prev.alterPhone,
      division: prev.division || customer.division || "",
      district: prev.district || customer.district || "",
      upazila: prev.upazila || customer.upazila || "",
      address: prev.address || customer.address || "",
    }));
  }, [customer]);

  const calcShipping = (district: string, sub: number, cfg: PaymentSettings) => {
    if (!district) return 0;
    if (cfg.freeDeliveryEnabled && sub >= cfg.freeDeliveryMinAmount) return 0;
    if (district === "DhakaCity") return cfg.deliveryChargeDhakaCity || 70;
    if (district === "DhakaSub") return cfg.deliveryChargeDhakaSub || 100;
    return cfg.deliveryChargeOutside || 130;
  };

  useEffect(() => {
    if (form.district) {
      setShipping(calcShipping(form.district, subtotal, settings));
    }
  }, [form.district, subtotal, settings]);

  const bkashDiscountActive = (() => {
    if (!settings.bkashDiscountEnabled) return false;
    if (settings.bkashDiscountAllTime) return true;
    const now = new Date();
    if (settings.bkashDiscountStartDate) {
      const start = new Date(settings.bkashDiscountStartDate);
      start.setHours(0, 0, 0, 0);
      if (now < start) return false;
    }
    if (settings.bkashDiscountEndDate) {
      const end = new Date(settings.bkashDiscountEndDate);
      end.setHours(23, 59, 59, 999);
      if (now > end) return false;
    }
    return true;
  })();

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  let potentialBkashDiscount = 0;
  if (bkashDiscountActive) {
    if (settings.bkashDiscountType === "percentage") {
      const calc = Math.round((afterCoupon * settings.bkashDiscountValue) / 100);
      potentialBkashDiscount =
        settings.bkashMaxDiscountAmount > 0
          ? Math.min(calc, settings.bkashMaxDiscountAmount)
          : calc;
    } else {
      potentialBkashDiscount = Math.min(afterCoupon, settings.bkashDiscountValue);
    }
  }
  const bkashDiscount = paymentMethod === "bkash" ? potentialBkashDiscount : 0;
  const finalTotal = Math.max(0, subtotal + shipping - couponDiscount - bkashDiscount);

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const applyCoupon = async () => {
    if (!couponInput.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          productIds: cart.map((c) => c.productId),
          cartTotal: subtotal,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Coupon is not valid");
      }
      const d = json.data;
      setCouponCode(d.code);
      setCouponDiscount(d.discountAmount);
      setCouponType(d.discountType);
      setCouponValue(d.discountValue);
      setCouponApplied(true);
      toast.success(
        d.discountType === "percentage"
          ? `Coupon applied! ${d.discountValue}% discount (Saved ৳${d.discountAmount.toLocaleString()})`
          : `Coupon applied! You saved ৳${d.discountAmount.toLocaleString()}`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid coupon code");
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!form.name.trim()) return void toast.error("Please enter your full name");
    if (!form.phone.trim()) return void toast.error("Please enter your phone number");
    if (!form.division) return void toast.error("Please select your division");
    if (!form.district) return void toast.error("Please select your district");
    if (!form.upazila.trim()) return void toast.error("Please enter your upazila/thana");
    if (!form.address.trim()) return void toast.error("Please enter your delivery address details");
    if (paymentMethod === "bkash" && !transactionId.trim()) {
      return void toast.error("অনুগ্রহ করে bKash ট্রানজেকশন আইডি (TrxID) দিন");
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          alterPhone: form.alterPhone || undefined,
          division: form.division,
          district: form.district,
          upazila: form.upazila,
          address: form.address,
          note: orderNote.trim() || undefined,
          paymentMethod,
          transactionId:
            paymentMethod === "bkash" ? transactionId.trim().toUpperCase() : undefined,
          senderBkashNumber:
            paymentMethod === "bkash" ? senderBkashNumber.trim() : undefined,
          bkashDiscountType: bkashDiscount > 0 ? settings.bkashDiscountType : undefined,
          bkashDiscountValue: bkashDiscount > 0 ? settings.bkashDiscountValue : 0,
          bkashDiscountAmount: bkashDiscount,
          couponCode: couponApplied ? couponCode : undefined,
          discountAmount: couponApplied ? couponDiscount : 0,
          shipping,
          totalPrice: finalTotal,
          products: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            name: item.name,
            price: item.price,
            size: String(item.size),
            photo: item.photo,
            category: item.category,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to place order");
      }
      setPlacedOrderNumber(json.data?.orderNumber || "");
      setPlacedOrderPhone(form.phone);
      clearCart();
      setOrderSuccess(true);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      toast.success("Order placed successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Please fill required information or try with another number"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
        <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-2xl shadow-lg border border-gray-100 text-center">
          <div>
            <div className="mx-auto w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4">
              <CircleCheckBig className="h-12 w-12 text-green-500" />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Order Successful!
            </h2>
            {placedOrderNumber && (
              <p className="mt-2 text-xs font-mono font-bold text-neutral-700 bg-neutral-100 inline-block px-3 py-1 rounded-full">
                Order ID: {placedOrderNumber}
              </p>
            )}
            <p className="mt-3 text-sm text-gray-600">
              Thank you for your order. We&apos;ll process it right away.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            {placedOrderNumber && (
              <Link
                href={`/track-order?orderNumber=${encodeURIComponent(placedOrderNumber)}&phone=${encodeURIComponent(placedOrderPhone)}`}
                className="w-full flex justify-center items-center px-6 py-3 border border-black text-sm font-semibold rounded-xl text-black bg-white hover:bg-neutral-100 transition-all"
              >
                <Truck className="mr-2 h-4 w-4" />
                Track Live Order Status
              </Link>
            )}
            <Link
              href={customer ? "/account" : "/register"}
              className="w-full flex justify-center items-center px-6 py-3 border border-neutral-200 text-sm font-semibold rounded-xl text-neutral-700 bg-neutral-50 hover:bg-neutral-100 transition-all"
            >
              {customer ? "View in My Account Portal" : "Sign Up to View All Orders"}
            </Link>
            <button
              type="button"
              onClick={() => router.push("/products")}
              className="w-full flex justify-center items-center px-6 py-3.5 border border-transparent text-base font-semibold rounded-xl text-white bg-black hover:bg-neutral-800 cursor-pointer transition-all shadow-md"
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              Shop More
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Customer Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Customer Details
            </h2>

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleFieldChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="flex items-center">
                      <Phone size={16} className="mr-2" />
                      Phone
                    </span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleFieldChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Your phone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="flex items-center">
                      <Phone size={16} className="mr-2" />
                      Alternative phone(optional)
                    </span>
                  </label>
                  <input
                    type="tel"
                    name="alterPhone"
                    value={form.alterPhone}
                    onChange={handleFieldChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Your phone number(Optional)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Division
                  </label>
                  <select
                    name="division"
                    value={form.division}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        division: val,
                        district: "",
                        upazila: "",
                      }));
                    }}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    District
                  </label>
                  <select
                    name="district"
                    value={form.district}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        district: val,
                        upazila: "",
                      }));
                      setShipping(calcShipping(val, subtotal, settings));
                    }}
                    required
                    disabled={!form.division}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Select District</option>
                    {form.division &&
                      Object.keys(
                        BANGLADESH_LOCATIONS[form.division]?.districts || {}
                      ).map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Upazila/Thana
                </label>
                <input
                  type="text"
                  name="upazila"
                  value={form.upazila}
                  onChange={handleFieldChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  placeholder="Enter your Upazila/Thana"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center">
                    <MapPin size={16} className="mr-2" />
                    Details Delivery Address
                  </span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleFieldChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                  placeholder="House no., road no., details"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center justify-between">
                    <span className="flex items-center">
                      <FileText size={16} className="mr-2 text-gray-600" />
                      <span>Order Note / Special Instructions (Optional)</span>
                    </span>
                    <span className="text-xs text-neutral-400 font-normal">ঐচ্ছিক</span>
                  </span>
                </label>
                <textarea
                  name="orderNote"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-sm resize-none"
                  placeholder="Special instructions for delivery (e.g. deliver after 5pm, call before delivery, specific landmark)..."
                />
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-md p-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
              <Package size={24} className="mr-2" />
              Order Summary
            </h2>

            {settings.freeDeliveryEnabled &&
              settings.freeDeliveryMinAmount > 0 &&
              subtotal < settings.freeDeliveryMinAmount && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80 shadow-xs transition-all">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-950 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        আর মাত্র{" "}
                        <span className="font-bold text-emerald-700 font-mono text-sm">
                          ৳{(settings.freeDeliveryMinAmount - subtotal).toLocaleString()}
                        </span>{" "}
                        টাকার পণ্য যোগ করলেই পাচ্ছেন ফ্রি ডেলিভারি!
                      </span>
                    </span>
                  </div>
                  <div className="w-full bg-emerald-200/70 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-2 rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.min(
                          100,
                          (subtotal / settings.freeDeliveryMinAmount) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

            <div className="space-y-4">
              {cart.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size || idx}`}
                  className="flex items-center space-x-4"
                >
                  <Image
                    height={100}
                    width={100}
                    src={item.photo || ""}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-800">{item.name}</h3>
                    <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    <p className="text-sm text-gray-500">Size: {item.size}</p>
                  </div>
                  <div className="text-sm font-semibold text-gray-800">
                    ৳ {(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-gray-200 pt-5">
              <h3 className="text-base font-semibold text-gray-800 mb-3">
                Payment Method
              </h3>

              <div className="space-y-3">
                {settings.codEnabled && (
                  <label
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
                      paymentMethod === "cod"
                        ? "bg-black/5 border-black ring-1 ring-black"
                        : "bg-gray-50 border-gray-200 hover:bg-gray-100/70"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="h-4 w-4 text-black accent-black cursor-pointer"
                      />
                      <span className="flex items-center text-sm font-semibold text-gray-800">
                        <Truck size={18} className="mr-2 text-gray-600" />
                        Cash on Delivery
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Pay upon delivery</span>
                  </label>
                )}

                {settings.bkashEnabled && (
                  <label
                    onClick={() => setPaymentMethod("bkash")}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
                      paymentMethod === "bkash"
                        ? "bg-pink-50/70 border-[#E2136E] ring-1 ring-[#E2136E]"
                        : "bg-gray-50 border-gray-200 hover:bg-pink-50/30"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bkash"
                        checked={paymentMethod === "bkash"}
                        onChange={() => setPaymentMethod("bkash")}
                        className="h-4 w-4 text-[#E2136E] accent-[#E2136E] cursor-pointer"
                      />
                      <div className="flex items-center flex-wrap gap-2">
                        <Image
                          src="/bkash-logo.svg"
                          alt="bKash"
                          width={80}
                          height={32}
                          className="w-16 h-8 object-contain shrink-0"
                        />
                        <span className="text-sm font-semibold text-gray-800">bKash</span>
                        {bkashDiscountActive && potentialBkashDiscount > 0 && (
                          <span className="text-xs font-semibold text-[#E2136E] bg-pink-100 px-2 py-0.5 rounded-full border border-pink-200">
                            (
                            {settings.bkashDiscountType === "percentage"
                              ? `${settings.bkashDiscountValue}% Discount`
                              : `৳${settings.bkashDiscountValue} Discount`}{" "}
                            - Save ৳{potentialBkashDiscount})
                          </span>
                        )}
                      </div>
                    </div>
                    {paymentMethod === "bkash" && potentialBkashDiscount > 0 && (
                      <span className="text-xs font-bold text-emerald-600 shrink-0">
                        - ৳{potentialBkashDiscount}
                      </span>
                    )}
                  </label>
                )}

                {settings.bkashEnabled && paymentMethod === "bkash" && (
                  <div className="p-4 rounded-xl border border-pink-200 bg-pink-50/40 space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-pink-200/60">
                      <div>
                        <span className="text-xs font-bold text-[#E2136E] uppercase tracking-wider block">
                          bKash মার্চেন্ট পেমেন্ট
                        </span>
                        <span className="text-xs text-neutral-600">
                          bKash অ্যাপ থেকে <strong>পেমেন্ট</strong> করুন
                        </span>
                      </div>
                      {settings.bkashQrCode && (
                        <button
                          type="button"
                          onClick={() => setQrOpen(true)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#E2136E] bg-white border border-pink-200 px-2.5 py-1 rounded-lg hover:bg-pink-50 cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>QR কোড দেখুন</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-white border border-pink-100 flex items-center justify-between">
                        <div>
                          <span className="text-neutral-500 block text-[11px]">
                            মার্চেন্ট নাম্বার
                          </span>
                          <span className="font-bold text-neutral-900 font-mono text-sm tracking-wide">
                            {settings.bkashNumber || "01944576159"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const num = settings.bkashNumber || "01944576159";
                            navigator.clipboard.writeText(num);
                            setCopied(true);
                            toast.success("মার্চেন্ট নাম্বার কপি করা হয়েছে!");
                            setTimeout(() => setCopied(false), 2000);
                          }}
                          className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-600 cursor-pointer"
                          title="Copy Number"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white border border-pink-100 flex flex-col justify-center">
                        <span className="text-neutral-500 block text-[11px]">
                          পরিশোধযোগ্য মোট টাকা
                        </span>
                        <span className="font-bold text-[#E2136E] font-mono text-sm">
                          ৳ {finalTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white/80 border border-pink-100 text-xs text-neutral-600 space-y-1">
                      <p className="font-semibold text-neutral-800 text-[11px]">
                        পেমেন্ট করার নিয়ম:
                      </p>
                      <ol className="list-decimal list-inside space-y-0.5 text-[11px] leading-relaxed">
                        <li>
                          bKash অ্যাপে <strong>পেমেন্ট</strong> অপশনে যান
                        </li>
                        <li>
                          মার্চেন্ট নাম্বার{" "}
                          <strong>{settings.bkashNumber || "01944576159"}</strong> দিন বা QR
                          কোড স্ক্যান করুন
                        </li>
                        <li>
                          টাকার পরিমাণ <strong>৳ {finalTotal.toFixed(2)}</strong> দিন এবং পিন
                          দিয়ে পেমেন্ট সম্পন্ন করুন
                        </li>
                        <li>
                          পেমেন্ট সফল হলে নিচে প্রাপ্ত <strong>TrxID</strong> দিন
                        </li>
                      </ol>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="text-xs font-semibold text-neutral-800 block mb-1">
                          bKash Transaction ID (TrxID){" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="উদাহরণ: BAE4X98KL1"
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E2136E] uppercase font-mono tracking-wider"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-neutral-800 block mb-1">
                          যে বিকাশ নাম্বার থেকে টাকা পাঠিয়েছেন (ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          placeholder="01XXXXXXXXX"
                          value={senderBkashNumber}
                          onChange={(e) => setSenderBkashNumber(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E2136E]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Totals & Coupon */}
            <div className="mt-6 border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">৳ {subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium">
                  {settings.freeDeliveryEnabled &&
                  settings.freeDeliveryMinAmount > 0 &&
                  subtotal >= settings.freeDeliveryMinAmount ? (
                    <span className="text-emerald-600 font-bold">Free</span>
                  ) : form.district ? (
                    shipping === 0 ? (
                      <span className="text-emerald-600 font-bold">Free</span>
                    ) : (
                      `৳ ${shipping.toFixed(2)}`
                    )
                  ) : (
                    <span className="text-xs text-neutral-400">Select District</span>
                  )}
                </span>
              </div>

              <div className="pt-2 pb-1">
                {couponApplied ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <CircleCheckBig className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-emerald-700 font-mono tracking-wider">
                        {couponCode}
                      </span>
                      {couponType === "percentage" && couponValue > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded border border-emerald-200">
                          {couponValue}% OFF
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCouponCode("");
                        setCouponInput("");
                        setCouponDiscount(0);
                        setCouponType(null);
                        setCouponValue(0);
                        setCouponApplied(false);
                        toast.info("Coupon removed");
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter coupon code (e.g. STL10)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.trim())}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCoupon();
                        }
                      }}
                      className="flex-1 text-xs border border-gray-200 rounded-lg p-2 font-mono font-bold tracking-wider focus:outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponLoading}
                      className="bg-black hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-all cursor-pointer shrink-0"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </div>
                )}
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span>Coupon Discount</span>
                    {couponType === "percentage" && couponValue > 0 && (
                      <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                        ({couponValue}%)
                      </span>
                    )}
                  </span>
                  <span>- ৳ {couponDiscount.toFixed(2)}</span>
                </div>
              )}

              {bkashDiscount > 0 && (
                <div className="flex justify-between text-sm text-[#E2136E] font-medium bg-pink-50/60 p-2 rounded-lg border border-pink-100">
                  <span className="flex items-center gap-1.5">
                    <Image
                      src="/bkash-logo.svg"
                      alt="bKash"
                      width={24}
                      height={24}
                      className="w-5 h-5 object-contain shrink-0"
                    />
                    <span>bKash Payment Discount</span>
                    {settings.bkashDiscountType === "percentage" && (
                      <span className="text-xs font-semibold bg-pink-100 text-[#E2136E] px-1.5 py-0.5 rounded">
                        ({settings.bkashDiscountValue}%)
                      </span>
                    )}
                  </span>
                  <span className="font-bold">- ৳ {bkashDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-semibold pt-1">
                <span>Total</span>
                <span>৳ {finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={submitting}
              className="mt-6 w-full bg-black text-white py-3 px-4 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="animate-spin mr-2 h-5 w-5" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard size={20} className="mr-2" />
                  Place Order
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {qrOpen && settings.bkashQrCode && (
        <div
          onClick={() => setQrOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xs w-full p-5 text-center space-y-3.5 shadow-2xl border border-neutral-100 relative"
          >
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="absolute top-3 right-3 p-1 rounded-full text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-neutral-900 text-sm">bKash মার্চেন্ট কিউআর কোড</h3>
            <img
              src={settings.bkashQrCode}
              alt="bKash Merchant QR"
              className="w-48 h-48 object-contain rounded-lg mx-auto"
            />
            <button
              type="button"
              onClick={() => setQrOpen(false)}
              className="w-full py-2 bg-neutral-900 hover:bg-black text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
