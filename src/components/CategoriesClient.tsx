"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CategoryCard } from "@/components/CategoryCard";
import type { Category } from "@/lib/types";

export function CategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && Array.isArray(json?.data)) {
          setCategories(json.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-neutral-600 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Home
          </Link>
          <span className="text-sm font-medium text-neutral-500">
            {categories.length} {categories.length === 1 ? "Category" : "Categories"}
          </span>
        </div>

        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
            All Categories
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto mt-2">
            Explore our complete collections and wardrobe essentials.
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <span className="h-0.5 w-10 bg-black rounded-full" />
            <span className="h-1.5 w-1.5 bg-black rounded-full" />
            <span className="h-0.5 w-10 bg-black rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 justify-items-center">
          {categories.map((cat) => (
            <CategoryCard key={cat._id} category={cat} />
          ))}
        </div>
      </div>
    </div>
  );
}
