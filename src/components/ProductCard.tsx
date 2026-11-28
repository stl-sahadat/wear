"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { computeDiscountPercent } from "@/lib/utils";

function SelectSizeModal({
  product,
  isOpen,
  onOpenChange,
}: {
  product: Product;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const availableSizes = Array.isArray(product.sizes)
    ? product.sizes.filter((s) => Number(s.stock) > 0).map((s) => s.size)
    : [];
  const isOutOfStock = availableSizes.length === 0;

  const { hasDiscount, originalPrice } = computeDiscountPercent(
    product.price,
    product.oldPrice,
    product.basePrice,
    product.storeDiscountApplied,
    product.storeDiscountPercentage
  );

  const handleOpenChange = (open: boolean) => {
    if (!open) setSelectedSize(null);
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md w-[92vw] rounded-2xl p-5 sm:p-6 bg-white border border-neutral-200 shadow-2xl">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="text-lg sm:text-xl font-bold text-neutral-900">
            Select Size
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-neutral-500">
            {isOutOfStock
              ? "This product is currently out of stock."
              : "Please choose an available size to add this item to your cart"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3.5 p-3 bg-neutral-50 rounded-xl border border-neutral-100 mt-1">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-white border border-neutral-200">
            <Image
              src={product.photo?.[0] || ""}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-neutral-900 truncate">
              {product.name}
            </h4>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-sm font-bold text-neutral-900">
                ৳ {product.price}
              </span>
              {hasDiscount && (
                <span className="text-xs text-neutral-400 line-through font-normal">
                  ৳ {originalPrice}
                </span>
              )}
            </div>
            {product.category && (
              <span className="text-[11px] text-neutral-500 font-medium tracking-wider">
                {product.category}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-neutral-700 tracking-wider">
              {isOutOfStock ? "Stock Status" : "Available Fits"}
            </label>
            {selectedSize && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <Check className="w-3 h-3" /> Size {selectedSize} Selected
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <div className="py-4 px-3 text-center rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              দুঃখিত, এই প্রোডাক্টের সব সাইজের স্টক শেষ হয়ে গেছে!
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              {availableSizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 min-w-[54px] px-3.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer border ${
                      active
                        ? "bg-black text-white border-black shadow-md scale-105"
                        : "bg-white text-neutral-800 border-neutral-200 hover:border-black hover:bg-neutral-50"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="mt-5 sm:mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="w-full sm:w-auto cursor-pointer rounded-lg border-neutral-300"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!selectedSize}
            onClick={() => {
              if (!selectedSize || isOutOfStock) return;
              addToCart({
                productId: product._id,
                name: product.name,
                photo: product.photo?.[0] || "",
                size: selectedSize,
                price: product.price,
                category: product.category,
              });
              toast.success("প্রোডাক্টটি কার্টে যোগ করা হয়েছে");
              setSelectedSize(null);
              onOpenChange(false);
            }}
            className="w-full sm:w-auto cursor-pointer rounded-lg bg-black hover:bg-neutral-800 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Confirm</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProductCard({ props }: { props: Product }) {
  const [modalOpen, setModalOpen] = useState(false);

  const { hasDiscount, originalPrice, percent } = computeDiscountPercent(
    props.price,
    props.oldPrice,
    props.basePrice,
    props.storeDiscountApplied,
    props.storeDiscountPercentage
  );

  return (
    <>
      <div className="group border border-neutral-200 rounded-xl hover:-translate-y-1.5 transition-all duration-300 hover:border-black p-2.5 bg-white shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="aspect-square relative rounded-lg overflow-hidden bg-neutral-100">
          {percent > 0 && (
            <div className="absolute top-2 right-2 z-10 pointer-events-none">
              <span className="bg-red-600 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                -{percent}%
              </span>
            </div>
          )}
          <Link href={`/products/${props._id}`} className="block h-full w-full">
            <Image
              src={props.photo?.[0] || ""}
              alt={props.name}
              height={300}
              width={300}
              className="h-full w-full object-cover object-center cursor-pointer transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        </div>

        <div className="mt-3">
          <Link href={`/products/${props._id}`} className="block">
            <h3 className="text-base sm:text-lg font-semibold text-black line-clamp-1 cursor-pointer hover:underline">
              {props.name}
            </h3>
          </Link>

          <div className="flex items-baseline gap-1.5 sm:gap-2 mt-0.5 flex-nowrap">
            <span className="text-red-600 text-xs sm:text-base font-bold whitespace-nowrap">
              Tk {props.price} BDT
            </span>
            {hasDiscount && (
              <span className="text-neutral-400 text-[10px] sm:text-sm line-through font-normal whitespace-nowrap">
                Tk {originalPrice} BDT
              </span>
            )}
          </div>

          <Button
            variant="outline"
            className="w-full mt-2.5 group/btn cursor-pointer bg-black text-white hover:bg-neutral-800 hover:text-white rounded-lg border-black uppercase"
            onClick={(e) => {
              e.stopPropagation();
              setModalOpen(true);
            }}
          >
            ADD TO CART
          </Button>
        </div>
      </div>

      <SelectSizeModal
        product={props}
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  );
}
