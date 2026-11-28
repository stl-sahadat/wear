"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import type { Category } from "@/lib/types";

export function CategoryCard({ category }: { category: Category }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <div
      onClick={() => {
        setLoading(true);
        router.push(`/categories/${encodeURIComponent(category.name)}`);
      }}
      className="group flex flex-col items-center cursor-pointer transition-all duration-300 relative w-full max-w-[240px]"
    >
      <div className="relative aspect-square w-full max-w-[160px] sm:max-w-[200px] lg:max-w-[240px] rounded-full p-1 sm:p-1.5 border-2 border-neutral-200 group-hover:border-black transition-all duration-300 shadow-sm group-hover:shadow-xl bg-white">
        {loading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 rounded-full backdrop-blur-xs">
            <span className="animate-spin h-7 w-7 border-2 border-black border-t-transparent rounded-full" />
          </div>
        )}
        {category.isTop && (
          <div className="absolute top-1 right-2 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black text-white text-[11px] font-semibold shadow-md">
            <Sparkles className="w-2.5 h-2.5 text-amber-400" />
            <span>Top</span>
          </div>
        )}
        <div className="relative w-full h-full rounded-full overflow-hidden bg-neutral-100">
          <Image
            src={
              category.photo ||
              "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600"
            }
            alt={category.name}
            fill
            sizes="(max-width: 640px) 160px, (max-width: 1024px) 200px, 240px"
            className="object-cover rounded-full transition-transform duration-500 group-hover:scale-110"
          />
        </div>
      </div>

      <h3 className="mt-3 sm:mt-4 text-center text-sm sm:text-base md:text-lg font-bold text-neutral-900 group-hover:text-black transition-colors tracking-tight">
        {category.name}
      </h3>
      {category.extra && (
        <span className="text-xs sm:text-sm text-neutral-500 text-center mt-0.5 line-clamp-1">
          {category.extra}
        </span>
      )}
    </div>
  );
}
