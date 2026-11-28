"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/lib/types";

export function CategoryDetailClient({
  categoryName,
  initialExtra,
  initialProducts,
}: {
  categoryName: string;
  initialExtra: string;
  initialProducts: Product[];
}) {
  const params = useParams<{ name?: string }>();
  const activeName = params?.name ? decodeURIComponent(params.name) : categoryName;

  const [extra, setExtra] = useState(
    activeName === categoryName ? initialExtra : `Explore all products in ${activeName}.`
  );
  const [products, setProducts] = useState<Product[]>(
    activeName === categoryName ? initialProducts : []
  );
  const [loading, setLoading] = useState(activeName !== categoryName);

  useEffect(() => {
    let cancelled = false;
    async function syncCategory() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/categories"),
          fetch(
            `/api/products?category=${encodeURIComponent(activeName)}&limit=100&sortBy=createdAt&sortOrder=desc`
          ),
        ]);
        if (cancelled) return;
        if (catRes.ok) {
          const catJson = await catRes.json();
          if (Array.isArray(catJson?.data)) {
            const match = (catJson.data as Category[]).find(
              (c) => c.name.toLowerCase() === activeName.toLowerCase()
            );
            setExtra(match?.extra || `Explore all products in ${activeName}.`);
          }
        }
        if (prodRes.ok) {
          const prodJson = await prodRes.json();
          if (Array.isArray(prodJson?.data)) {
            setProducts(prodJson.data);
          }
        }
      } catch {
        // Keep seeded initial data when offline
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    syncCategory();
    return () => {
      cancelled = true;
    };
  }, [activeName]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <Link href="/categories" className="hover:text-black transition-colors">
            Categories
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 font-medium">{activeName}</span>
        </nav>

        <div className="text-center my-8 sm:my-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            {activeName}
          </h1>
          <p className="text-sm md:text-base text-gray-600 max-w-xl mx-auto mt-2">
            {extra}
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <span className="h-0.5 w-10 bg-black rounded-full" />
            <span className="h-1.5 w-1.5 bg-black rounded-full" />
            <span className="h-0.5 w-10 bg-black rounded-full" />
          </div>
        </div>

        <div className="flex items-center justify-between mb-6 pb-3 border-b border-neutral-200">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Categories</span>
          </Link>
          <span className="text-sm font-semibold text-neutral-700">
            {products.length} {products.length === 1 ? "Product" : "Products"} Found
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="aspect-[4/5] bg-neutral-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} props={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-neutral-200">
            <p className="text-neutral-500 text-sm">
              No products found in this category yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
