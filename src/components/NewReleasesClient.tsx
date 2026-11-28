"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export function NewReleasesClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products?limit=40&sortBy=createdAt&sortOrder=desc&newReleases=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && Array.isArray(json?.data)) {
          setProducts(json.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 font-medium">New Releases</span>
        </nav>

        <div className="text-center my-8 sm:my-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            New Releases!
          </h1>
          <p className="text-sm md:text-base text-gray-600 max-w-xl mx-auto mt-2">
            Discover the latest arrivals and exclusive drops from STL WEAR.
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <span className="h-0.5 w-10 bg-black rounded-full" />
            <span className="h-1.5 w-1.5 bg-black rounded-full" />
            <span className="h-0.5 w-10 bg-black rounded-full" />
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-black"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse All Products</span>
          </Link>
          <span className="text-sm text-neutral-500 font-medium">
            {products.length} Products Found
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} props={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
