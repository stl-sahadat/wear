"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CircleMinus,
  CirclePlus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { cart, removeFromCart, clearCart, updateQuantity } = useCart();
  const router = useRouter();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-full">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold flex items-center gap-3 text-neutral-900">
              <ShoppingCart className="w-7 h-7 text-black" />
              Cart
            </h1>
            <span className="text-sm text-neutral-500 font-medium">
              {totalItems} items
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-neutral-200 shadow-sm">
              <ShoppingCart className="w-16 h-16 mx-auto text-neutral-400 mb-4" />
              <p className="text-xl text-neutral-600 mb-4">Cart is empty</p>
              <Link
                href="/products"
                className="inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-medium bg-black hover:bg-neutral-800 text-white transition-colors cursor-pointer"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 divide-y divide-neutral-100 shadow-xs">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="p-4 sm:p-5 flex items-center gap-4"
                  >
                    <Link
                      href={`/products/${item.productId}`}
                      className="relative w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0 border border-neutral-200"
                    >
                      <Image
                        src={item.photo || ""}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-sm sm:text-base font-semibold text-neutral-900 hover:underline line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-neutral-500 mt-1">
                        Size: <span className="font-semibold text-neutral-800">{item.size}</span>
                      </p>
                      <p className="text-sm font-bold text-neutral-900 mt-1">
                        ৳ {item.price}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.size, item.quantity - 1)
                        }
                        className="text-neutral-600 hover:text-black cursor-pointer"
                      >
                        <CircleMinus className="w-5 h-5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateQuantity(item.productId, item.size, item.quantity + 1)
                        }
                        className="text-neutral-600 hover:text-black cursor-pointer"
                      >
                        <CirclePlus className="w-5 h-5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => {
                        removeFromCart(item.productId, item.size);
                        toast.info("Item removed from cart");
                      }}
                      className="p-2 text-neutral-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="p-4 flex justify-between items-center bg-neutral-50/70 rounded-b-2xl">
                  <Link
                    href="/products"
                    className="text-xs sm:text-sm font-medium text-neutral-600 hover:text-black"
                  >
                    Continue Shopping
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      toast.info("Cart cleared");
                    }}
                    className="text-xs sm:text-sm font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-xs space-y-4">
                <h2 className="text-lg font-bold text-neutral-900">Order Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Items ({totalItems})</span>
                    <span className="font-semibold">৳ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <div className="border-t border-neutral-200 pt-3 flex justify-between text-base font-bold">
                  <span>Subtotal</span>
                  <span>৳ {subtotal.toFixed(2)}</span>
                </div>
                <Button
                  type="button"
                  onClick={() => router.push("/checkout")}
                  className="w-full py-5 rounded-xl bg-black hover:bg-neutral-800 text-white font-semibold flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
