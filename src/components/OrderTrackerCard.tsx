"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  PackageCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@/lib/types";

const ORDER_STEPS: Array<{
  status: Exclude<OrderStatus, "cancelled">;
  label: string;
  sublabel: string;
}> = [
  { status: "pending", label: "Order Placed", sublabel: "Waiting for confirmation" },
  { status: "confirmed", label: "Accepted", sublabel: "Confirmed & packing" },
  { status: "shipped", label: "Shipped", sublabel: "On the way via courier" },
  { status: "delivered", label: "Delivered", sublabel: "Parcel handed over" },
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-blue-50 text-blue-800 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

const STEP_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  shipped: 2,
  delivered: 3,
  cancelled: -1,
};

export function OrderTrackerCard({ order }: { order: Order }) {
  const [copiedCode, setCopiedCode] = useState(false);
  const currentIdx = STEP_INDEX[order.status];
  const history = [...(order.statusHistory || [])].reverse();

  const copyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success("Tracking code copied");
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.error("Unable to copy tracking code");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-neutral-50/80 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono font-extrabold text-base text-neutral-900">
              {order.orderNumber}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                STATUS_BADGE[order.status]
              }`}
            >
              {order.status}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm font-extrabold text-neutral-900">
            Total: ৳ {order.totalPrice.toLocaleString()}
          </p>
          <p className="text-xs text-neutral-500 uppercase font-medium">
            {order.paymentMethod === "bkash" ? "bKash" : "Cash On Delivery"}
            {order.transactionId ? ` · TrxID: ${order.transactionId}` : ""}
          </p>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Progress Stepper */}
        {order.status === "cancelled" ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-900">Order Cancelled</p>
              <p className="text-xs text-rose-700 mt-0.5">
                {order.trackingNote ||
                  "This order was cancelled. Contact STL WEAR support at 01944576159 for assistance."}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ORDER_STEPS.map((step, idx) => {
              const reached = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              const StepIcon =
                idx === 0
                  ? Clock
                  : idx === 1
                    ? PackageCheck
                    : idx === 2
                      ? Truck
                      : CheckCircle2;
              return (
                <div
                  key={step.status}
                  className={`rounded-xl border p-3 transition-all ${
                    isCurrent
                      ? "border-black bg-neutral-900 text-white shadow-sm"
                      : reached
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                        : "border-neutral-200 bg-neutral-50 text-neutral-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <StepIcon className="w-4 h-4" />
                    <span className="text-[11px] font-mono font-bold">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-xs font-bold">{step.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isCurrent
                        ? "text-neutral-300"
                        : reached
                          ? "text-emerald-700"
                          : "text-neutral-400"
                    }`}
                  >
                    {step.sublabel}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Courier & Live Dispatch Info */}
        {(order.courierName || order.trackingCode || order.trackingNote) && (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-neutral-900">
                <Truck className="w-4 h-4" />
                <span>
                  {order.courierName
                    ? `Courier: ${order.courierName}`
                    : "Dispatch & Parcel Update"}
                </span>
              </div>
              {order.trackingNote && (
                <p className="text-xs text-neutral-600">{order.trackingNote}</p>
              )}
            </div>
            {order.trackingCode && (
              <button
                type="button"
                onClick={() => copyTracking(order.trackingCode!)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-neutral-300 text-xs font-mono font-bold text-neutral-900 hover:border-black cursor-pointer shrink-0"
              >
                <span>{order.trackingCode}</span>
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-neutral-500" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Ordered Items & Shipping Address */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
              Items ({order.products.length})
            </p>
            <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-xl overflow-hidden">
              {order.products.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size}-${idx}`}
                  className="p-3 flex items-center gap-3 bg-white"
                >
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
                    <Image
                      src={
                        item.photo ||
                        "https://pub-635ad572cb6242e8ad2fadce14424873.r2.dev/uploads/1790154089942-847990627-nike_3.webp"
                      }
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      Size: {item.size} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-neutral-900">
                    ৳ {(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-neutral-200 p-3.5 space-y-1.5 text-xs">
              <p className="font-bold uppercase tracking-wide text-neutral-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Delivery Destination
              </p>
              <p className="font-semibold text-neutral-900">{order.name}</p>
              <p className="text-neutral-600">{order.phone}</p>
              <p className="text-neutral-600 leading-relaxed">
                {order.address}, {order.upazila}, {order.district}, {order.division}
              </p>
            </div>

            {history.length > 0 && (
              <div className="rounded-xl border border-neutral-200 p-3.5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Live Activity Log
                </p>
                <div className="space-y-2">
                  {history.map((entry, idx) => (
                    <div
                      key={`${entry.timestamp}-${idx}`}
                      className="border-l-2 border-neutral-300 pl-2.5 text-xs"
                    >
                      <p className="font-semibold text-neutral-900 capitalize">
                        {entry.status}
                      </p>
                      <p className="text-neutral-600">{entry.message}</p>
                      <p className="text-[11px] text-neutral-400">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
