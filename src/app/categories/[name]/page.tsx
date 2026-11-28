import React from "react";
import { CategoryDetailClient } from "@/components/CategoryDetailClient";
import { getSeedCategories, getSeedProducts } from "@/lib/seedData";

export function generateStaticParams() {
  return getSeedCategories().map((cat) => ({
    name: cat.name,
  }));
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const decodedName = decodeURIComponent(name);
  const categoryObj = getSeedCategories().find(
    (c) => c.name.toLowerCase() === decodedName.toLowerCase()
  );
  const { data: products } = getSeedProducts({
    category: decodedName,
    limit: 100,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  return (
    <CategoryDetailClient
      categoryName={decodedName}
      initialExtra={categoryObj?.extra || `Explore all products in ${decodedName}.`}
      initialProducts={products}
    />
  );
}
