"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { computeDiscountPercent } from "@/lib/utils";

export function ProductDetailClient({
  product: initialProduct,
  relatedProducts: initialRelatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const params = useParams<{ id?: string }>();
  const routeId = params?.id ? decodeURIComponent(params.id) : initialProduct._id;
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product>(initialProduct);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(initialRelatedProducts);
  const [loading, setLoading] = useState(routeId !== initialProduct._id);
  const [notFoundState, setNotFoundState] = useState(false);

  const photos = product.photo?.length ? product.photo : [];
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"cart" | "buy_now" | null>(null);

  useEffect(() => {
    let cancelled = false;
    setActivePhoto(0);
    setSelectedSize(null);
    setNotFoundState(false);
    if (routeId === initialProduct._id) {
      setProduct(initialProduct);
      setRelatedProducts(initialRelatedProducts);
      setLoading(false);
    } else {
      setLoading(true);
    }

    async function syncProduct() {
      try {
        const [prodRes, relRes] = await Promise.all([
          fetch(`/api/products/${encodeURIComponent(routeId)}`),
          fetch(`/api/products/${encodeURIComponent(routeId)}?related=true&limit=8`),
        ]);
        if (cancelled) return;
        if (prodRes.status === 404) {
          setNotFoundState(true);
          return;
        }
        if (prodRes.ok) {
          const json = await prodRes.json();
          if (json?.data) {
            setProduct(json.data);
            document.title = `${json.data.name} | STL WEAR`;
          }
        }
        if (relRes.ok) {
          const relJson = await relRes.json();
          if (Array.isArray(relJson?.data)) {
            setRelatedProducts(relJson.data);
          }
        }
      } catch {
        // Keep seeded initial data if offline
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    syncProduct();
    return () => {
      cancelled = true;
    };
  }, [routeId, initialProduct, initialRelatedProducts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-[52vh] md:h-[70vh] bg-neutral-100 rounded-xl animate-pulse" />
            <div className="space-y-4 py-4">
              <div className="h-8 w-3/4 bg-neutral-100 rounded animate-pulse" />
              <div className="h-6 w-1/3 bg-neutral-100 rounded animate-pulse" />
              <div className="h-32 w-full bg-neutral-100 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFoundState) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Product Not Found</h1>
        <p className="text-sm text-neutral-500 mb-6">
          This product may have been removed or is currently unavailable.
        </p>
        <Button
          type="button"
          onClick={() => router.push("/products")}
          className="bg-black text-white hover:bg-neutral-800 cursor-pointer"
        >
          Browse All Products
        </Button>
      </div>
    );
  }

  const availableSizes = Array.isArray(product.sizes)
    ? product.sizes.filter((s) => Number(s.stock) > 0).map((s) => s.size)
    : [];
  const isOutOfStock = availableSizes.length === 0;

  const { hasDiscount, originalPrice, percent } = computeDiscountPercent(
    product.price,
    product.oldPrice,
    product.basePrice,
    product.storeDiscountApplied,
    product.storeDiscountPercentage
  );

  const handleAddToCart = () => {
    if (!selectedSize) {
      setPendingAction("cart");
      setSizeModalOpen(true);
      return;
    }
    addToCart({
      productId: product._id,
      name: product.name,
      photo: photos[0] || "",
      size: selectedSize,
      price: product.price,
      category: product.category,
    });
    toast.success("প্রোডাক্টটি কার্টে যোগ করা হয়েছে");
    setSizeModalOpen(false);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      setPendingAction("buy_now");
      setSizeModalOpen(true);
      return;
    }
    addToCart({
      productId: product._id,
      name: product.name,
      photo: photos[0] || "",
      size: selectedSize,
      price: product.price,
      category: product.category,
    });
    setSizeModalOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-white py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-2">
            {/* Gallery Column */}
            <div className="h-[52vh] md:h-[78vh] flex flex-col">
              <div className="relative h-[78%] md:h-[75%] overflow-hidden rounded-lg bg-neutral-50">
                {photos.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className={`absolute inset-0 transition-opacity duration-150 ${
                      activePhoto === idx
                        ? "opacity-100 z-10"
                        : "opacity-0 pointer-events-none z-0"
                    }`}
                  >
                    <Image
                      height={600}
                      width={600}
                      priority={idx === 0}
                      src={src}
                      alt={`${product.name} - View ${idx + 1}`}
                      className="h-full w-full mx-auto object-contain"
                    />
                  </div>
                ))}
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) =>
                          prev === 0 ? photos.length - 1 : prev - 1
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg z-20 cursor-pointer"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) =>
                          prev === photos.length - 1 ? 0 : prev + 1
                        )
                      }
                      aria-label="Next image"
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg z-20 cursor-pointer"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </>
                )}
              </div>

              <div className="h-[22%] md:h-[25%] grid grid-cols-4 gap-2 p-2 overflow-auto">
                {photos.map((src, idx) => (
                  <button
                    key={`${src}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activePhoto === idx
                        ? "border-blue-600 opacity-100"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={src}
                      height={200}
                      width={200}
                      alt={`${product.name} - Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Info Column */}
            <div className="flex flex-col">
              <h1 className="text-2xl font-semibold mb-4 text-neutral-900">
                {product.name}
              </h1>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl font-bold text-neutral-900">
                    <span className="text-[12px]">৳</span> {product.price}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-xl text-gray-400 line-through">
                        ৳ {originalPrice}
                      </span>
                      {percent > 0 && (
                        <span className="text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded-full shadow-xs">
                          -{percent}%
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="my-8">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Available Sizes</h3>
                  {selectedSize && (
                    <span className="text-xs font-semibold text-neutral-800 bg-neutral-100 border border-neutral-300 px-2.5 py-0.5 rounded-full">
                      Selected: <span className="font-bold">{selectedSize}</span>
                    </span>
                  )}
                </div>

                {isOutOfStock ? (
                  <div className="py-2.5 px-4 text-sm font-medium rounded-lg border border-rose-200 text-rose-700 bg-rose-50 inline-block">
                    দুঃখিত, এই মুহূর্তে কোনো সাইজ এভেইলেবল নেই (Stock Out)
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(active ? null : size)}
                          className={`py-2 px-4 text-sm font-semibold rounded-lg border transition-all cursor-pointer min-w-[50px] text-center ${
                            active
                              ? "bg-black text-white border-black shadow-sm scale-105"
                              : "border-neutral-200 text-neutral-900 bg-neutral-100 hover:border-black hover:bg-neutral-200"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                className="text-xs md:text-sm text-neutral-700 leading-relaxed tiptap-content mb-6"
                dangerouslySetInnerHTML={{ __html: product.details }}
              />

              <div className="grid grid-cols-2 gap-4 mt-auto">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="px-6 py-3 bg-black text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors rounded-lg font-medium"
                >
                  {isOutOfStock ? "Stock Out" : "Add to Cart"}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="px-6 py-3 bg-black text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors rounded-lg font-medium"
                >
                  {isOutOfStock ? "Stock Out" : "Buy Now"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Size Prompt Modal */}
        {sizeModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
            <div className="bg-white w-full sm:max-w-md md:max-w-lg rounded-lg shadow-lg p-6 flex flex-col">
              <h2 className="text-lg font-semibold mb-1 text-center text-neutral-900">
                {pendingAction === "buy_now" ? "Select Size to Buy Now" : "Select Size"}
              </h2>
              <p className="text-xs text-neutral-500 text-center mb-4">
                {pendingAction === "buy_now"
                  ? "অর্ডার সম্পন্ন করতে সাইজ নির্বাচন করে কনফার্ম করুন"
                  : "কার্টে যোগ করতে সাইজ নির্বাচন করুন"}
              </p>

              <div className="flex flex-wrap gap-2 justify-center my-3">
                {availableSizes.map((size) => (
                  <Button
                    key={size}
                    type="button"
                    variant={selectedSize === size ? "default" : "outline"}
                    onClick={() => setSelectedSize(size)}
                    className={`cursor-pointer px-4 py-2 ${
                      selectedSize === size
                        ? "bg-black text-white border-black"
                        : "border-neutral-300 hover:border-black"
                    }`}
                  >
                    {size}
                  </Button>
                ))}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row justify-between sm:justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto cursor-pointer"
                  onClick={() => {
                    setSizeModalOpen(false);
                    setPendingAction(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!selectedSize}
                  className="w-full sm:w-auto cursor-pointer bg-black text-white hover:bg-neutral-800"
                  onClick={() => {
                    if (!selectedSize) return;
                    addToCart({
                      productId: product._id,
                      name: product.name,
                      photo: photos[0] || "",
                      size: selectedSize,
                      price: product.price,
                      category: product.category,
                    });
                    setSizeModalOpen(false);
                    if (pendingAction === "buy_now") {
                      router.push("/checkout");
                    } else {
                      toast.success("প্রোডাক্টটি কার্টে যোগ করা হয়েছে");
                    }
                  }}
                >
                  {pendingAction === "buy_now" ? "Confirm & Checkout" : "Confirm"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* You May Also Like */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 pb-12 sm:pb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {relatedProducts.slice(0, 4).map((item) => (
                <ProductCard key={item._id} props={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
