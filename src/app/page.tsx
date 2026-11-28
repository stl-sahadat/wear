import React from "react";
import { HomeClient } from "@/components/HomeClient";
import { getSeedCategories, getSeedHeroSlides, getSeedProducts } from "@/lib/seedData";

export default function HomePage() {
  const slides = getSeedHeroSlides();
  const { data: newReleases } = getSeedProducts({
    limit: 4,
    sortBy: "createdAt",
    sortOrder: "desc",
    newReleasesOnly: true,
  });
  const topCategories = getSeedCategories()
    .filter((c) => c.isTop !== false)
    .slice(0, 4);
  const { data: allProducts } = getSeedProducts({
    limit: 8,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  return (
    <HomeClient
      initialSlides={slides}
      initialNewReleases={newReleases}
      initialTopCategories={topCategories}
      initialAllProducts={allProducts}
    />
  );
}
