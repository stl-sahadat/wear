"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import type { Category, HeroSlide, Product } from "@/lib/types";

function SectionDivider() {
  return (
    <div className="flex items-center justify-center gap-1.5 mt-3">
      <span className="h-0.5 w-10 bg-black rounded-full" />
      <span className="h-1.5 w-1.5 bg-black rounded-full" />
      <span className="h-0.5 w-10 bg-black rounded-full" />
    </div>
  );
}

export function HomeClient({
  initialSlides,
  initialNewReleases,
  initialTopCategories,
  initialAllProducts,
}: {
  initialSlides: HeroSlide[];
  initialNewReleases: Product[];
  initialTopCategories: Category[];
  initialAllProducts: Product[];
}) {
  const [slides] = useState<HeroSlide[]>(initialSlides);
  const [newReleases, setNewReleases] = useState<Product[]>(initialNewReleases);
  const [topCategories, setTopCategories] = useState<Category[]>(initialTopCategories);
  const [allProducts, setAllProducts] = useState<Product[]>(initialAllProducts);

  useEffect(() => {
    let cancelled = false;
    async function syncHomeData() {
      try {
        const [newRes, catRes, allRes] = await Promise.all([
          fetch("/api/products?limit=4&sortBy=createdAt&sortOrder=desc&newReleases=true"),
          fetch("/api/categories"),
          fetch("/api/products?limit=8&sortBy=createdAt&sortOrder=desc"),
        ]);
        if (cancelled) return;
        if (newRes.ok) {
          const json = await newRes.json();
          if (Array.isArray(json?.data)) setNewReleases(json.data);
        }
        if (catRes.ok) {
          const json = await catRes.json();
          if (Array.isArray(json?.data)) {
            setTopCategories(
              json.data.filter((c: Category) => c.isTop !== false).slice(0, 4)
            );
          }
        }
        if (allRes.ok) {
          const json = await allRes.json();
          if (Array.isArray(json?.data)) setAllProducts(json.data);
        }
      } catch {
        // Keep seeded initial data if network is offline
      }
    }
    syncHomeData();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-white">
      {/* Hero Carousel */}
      <section className="w-full flex justify-center items-center">
        <HeroSlider initialSlides={slides} />
      </section>

      {/* New Releases */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-neutral-900 tracking-tight">
            New Releases!
          </h2>
          <p className="mt-2 text-sm sm:text-base text-neutral-600 max-w-xl">
            Discover the latest arrivals and exclusive drops from STL WEAR.
          </p>
          <SectionDivider />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {newReleases.map((product) => (
            <ProductCard key={product._id} props={product} />
          ))}
        </div>

        <div className="flex items-center justify-center mt-8 sm:mt-10">
          <Link href="/new-releases">
            <Button className="group cursor-pointer !px-10 sm:!px-12 py-5 min-w-[160px] sm:min-w-[180px] rounded-full bg-black hover:bg-neutral-800 text-white font-semibold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2">
              <span>View All</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Top Categories */}
      {topCategories.length > 0 && (
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-neutral-900 tracking-tight">
              Top Categories
            </h2>
            <p className="mt-2 text-sm sm:text-base text-neutral-600 max-w-xl">
              Explore our most popular collections and wardrobe essentials.
            </p>
            <SectionDivider />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 w-full">
            {topCategories.map((cat) => (
              <Link
                key={cat._id}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="group flex flex-col items-center cursor-pointer transition-all duration-300"
              >
                <div className="relative aspect-square w-full max-w-[160px] sm:max-w-[200px] lg:max-w-[240px] rounded-full p-1 sm:p-1.5 border-2 border-neutral-200 group-hover:border-black transition-all duration-300 shadow-sm group-hover:shadow-xl bg-white">
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-neutral-100">
                    <Image
                      src={
                        cat.photo ||
                        "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600"
                      }
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 160px, (max-width: 1024px) 200px, 240px"
                      className="object-cover rounded-full transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </div>
                <h3 className="mt-3 sm:mt-4 text-center text-sm sm:text-base md:text-lg font-bold text-neutral-900 group-hover:text-black transition-colors tracking-tight">
                  {cat.name}
                </h3>
                {cat.extra && (
                  <span className="text-xs sm:text-sm text-neutral-500 text-center mt-0.5">
                    {cat.extra}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-center mt-8 sm:mt-12">
            <Link href="/categories">
              <Button className="group cursor-pointer !px-10 sm:!px-12 py-5 min-w-[160px] sm:min-w-[180px] rounded-full bg-black hover:bg-neutral-800 text-white font-semibold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2">
                <span>See more</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* All Products */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8 sm:mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-neutral-900 tracking-tight">
              All Products
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 font-normal sm:text-right">
              Explore our complete range of premium streetwear essentials.
            </p>
          </div>
          <div className="flex items-center justify-center gap-1.5 mt-3 sm:mt-4">
            <span className="h-0.5 w-10 bg-black rounded-full" />
            <span className="h-1.5 w-1.5 bg-black rounded-full" />
            <span className="h-0.5 w-10 bg-black rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {allProducts.map((product) => (
            <ProductCard key={product._id} props={product} />
          ))}
        </div>

        <div className="flex items-center justify-center mt-8 sm:mt-10">
          <Link href="/products">
            <Button className="group cursor-pointer !px-10 sm:!px-12 py-5 min-w-[160px] sm:min-w-[180px] rounded-full bg-black hover:bg-neutral-800 text-white font-semibold text-sm sm:text-base shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2">
              <span>See all</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
