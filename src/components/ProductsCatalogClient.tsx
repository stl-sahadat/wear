"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  ChevronLeft,
  ChevronRight,
  PackageX,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import type { Category, Product } from "@/lib/types";

const PER_PAGE_OPTIONS = [
  { label: "20 / page", value: 20 },
  { label: "40 / page", value: 40 },
  { label: "60 / page", value: 60 },
  { label: "80 / page", value: 80 },
  { label: "100 / page", value: 100 },
];

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
];

export function ProductsCatalogClient() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [dateSort, setDateSort] = useState("newest");
  const [sortByOption, setSortByOption] = useState("newest");

  useEffect(() => {
    setSearchInput(initialSearch);
    setDebouncedSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      setPage(1);
    }
  }, [initialCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { sortBy, sortOrder } = useMemo(() => {
    if (sortByOption === "price-low") return { sortBy: "price", sortOrder: "asc" };
    if (sortByOption === "price-high") return { sortBy: "price", sortOrder: "desc" };
    if (sortByOption === "oldest") return { sortBy: "createdAt", sortOrder: "asc" };
    return { sortBy: "createdAt", sortOrder: "desc" };
  }, [sortByOption]);

  const { data: productsRes, isLoading } = useQuery<{
    data: Product[];
    meta: { page: number; limit: number; total: number; totalPage: number };
  }>({
    queryKey: [
      "products-paginated",
      page,
      limit,
      debouncedSearch,
      selectedCategory,
      sortBy,
      sortOrder,
    ],
    queryFn: async () => {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        searchTerm: debouncedSearch,
        category: selectedCategory,
        sortBy,
        sortOrder,
      });
      const res = await fetch(`/api/products?${qs.toString()}`);
      return res.json();
    },
  });

  const { data: categoriesRes } = useQuery<{ data: Category[] }>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/categories");
      return res.json();
    },
    staleTime: 60_000,
  });

  const products = productsRes?.data || [];
  const meta = productsRes?.meta || { page: 1, limit, total: 0, totalPage: 1 };
  const total = meta.total;
  const totalPages = Math.max(1, meta.totalPage);
  const categories = categoriesRes?.data || [];

  const resetAll = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedCategory("");
    setSortByOption("newest");
    setDateSort("newest");
    setPage(1);
  };

  const toggleCategory = (catName: string) => {
    setSelectedCategory((prev) =>
      prev.toLowerCase() === catName.toLowerCase() ? "" : catName
    );
    setPage(1);
  };

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const list: Array<number | string> = [];
    if (page <= 4) {
      for (let i = 1; i <= 5; i++) list.push(i);
      list.push("...", totalPages);
    } else if (page >= totalPages - 3) {
      list.push(1, "...");
      for (let i = totalPages - 4; i <= totalPages; i++) list.push(i);
    } else {
      list.push(1, "...", page - 1, page, page + 1, "...", totalPages);
    }
    return list;
  }, [page, totalPages]);

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);
  const hasActiveFilters = Boolean(
    selectedCategory || searchInput.trim() || sortByOption !== "newest"
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 font-medium">All Products</span>
        </nav>

        <div className="text-center my-8 sm:my-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight font-sans">
            Country&apos;s Best Drop Tees
          </h1>
          <p className="text-sm md:text-base text-gray-600 max-w-xl mx-auto mt-2 font-normal tracking-wide leading-relaxed">
            Crafted from 100% fine cotton for unmatched comfort, long-lasting durability, and
            streetwear elegance.
          </p>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            <span className="h-0.5 w-10 bg-black rounded-full" />
            <span className="h-1.5 w-1.5 bg-black rounded-full" />
            <span className="h-0.5 w-10 bg-black rounded-full" />
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mb-6 overflow-x-auto pb-2">
          <div className="flex items-center justify-between gap-3 min-w-max">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleCategory("")}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  !selectedCategory
                    ? "bg-black text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-black border border-gray-200/50"
                }`}
              >
                All Categories ({total})
              </button>
              {categories.map((cat) => {
                const active = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => toggleCategory(cat.name)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-black text-white shadow-sm"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-black border border-gray-200/50"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Search & Sort Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/70 shadow-sm mb-6 flex flex-col gap-3.5">
          <div className="relative w-full">
            <Search className="w-[18px] h-[18px] text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search products ..."
              className="w-full pl-10 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-black transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-2.5 sm:gap-3 pt-2.5 border-t border-gray-100">
            <div className="flex items-center gap-2 sm:gap-3">
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Items per page"
                className="h-9 px-3 sm:px-3.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100/90 text-xs sm:text-sm font-medium text-gray-800 cursor-pointer"
              >
                {PER_PAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="text-xs sm:text-sm font-medium text-neutral-500">
                {total} {total === 1 ? "Product" : "Products"} Found
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSortByOption((prev) => (prev === "price-high" ? dateSort : "price-high"));
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  sortByOption === "price-high"
                    ? "bg-black text-white border-black"
                    : "bg-gray-50 text-neutral-700 border-gray-200 hover:border-black"
                }`}
              >
                <ArrowDownWideNarrow className="w-3.5 h-3.5" />
                <span>Price: High to Low</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSortByOption((prev) => (prev === "price-low" ? dateSort : "price-low"));
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  sortByOption === "price-low"
                    ? "bg-black text-white border-black"
                    : "bg-gray-50 text-neutral-700 border-gray-200 hover:border-black"
                }`}
              >
                <ArrowUpWideNarrow className="w-3.5 h-3.5" />
                <span>Price: Low to High</span>
              </button>

              <select
                value={dateSort}
                onChange={(e) => {
                  setDateSort(e.target.value);
                  setSortByOption(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort by date"
                className="h-8 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold text-neutral-800 cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {selectedCategory && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
                Category: {selectedCategory}
                <button
                  type="button"
                  onClick={() => toggleCategory("")}
                  className="hover:opacity-75 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {searchInput.trim() && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-medium">
                Search: {searchInput}
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setPage(1);
                  }}
                  className="hover:opacity-75 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-black px-2 py-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset All
            </button>
          </div>
        )}

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="border border-neutral-200 rounded-xl p-2.5 bg-white space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-neutral-200 rounded-lg" />
                <div className="h-4 bg-neutral-200 rounded w-3/4" />
                <div className="h-4 bg-neutral-200 rounded w-1/3" />
                <div className="h-9 bg-neutral-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} props={product} />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-200 pt-6">
              <p className="text-xs sm:text-sm text-neutral-500">
                Showing {startItem}–{endItem} of {total} products (Page {page} of {totalPages})
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {pageNumbers.map((num, i) =>
                  typeof num === "string" ? (
                    <span key={`${num}-${i}`} className="px-2 text-neutral-400 text-sm">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={num}
                      variant={num === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(num)}
                      className={num === page ? "bg-black text-white hover:bg-neutral-800" : ""}
                    >
                      {num}
                    </Button>
                  )
                )}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => goToPage(page + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-neutral-200 space-y-3">
            <PackageX className="w-10 h-10 text-neutral-300 mx-auto" />
            <h3 className="text-lg font-semibold text-neutral-900">No products found</h3>
            <p className="text-sm text-neutral-500">
              {searchInput
                ? `No matches found for "${searchInput}".`
                : "Try selecting a different category or resetting filters."}
            </p>
            <Button onClick={resetAll} className="bg-black text-white hover:bg-neutral-800">
              Reset Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
