import React, { Suspense } from "react";
import { ProductsCatalogClient } from "@/components/ProductsCatalogClient";

export const metadata = {
  title: "All Products | STL WEAR",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 bg-neutral-100 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      }
    >
      <ProductsCatalogClient />
    </Suspense>
  );
}
