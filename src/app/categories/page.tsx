import React from "react";
import { CategoriesClient } from "@/components/CategoriesClient";
import { getSeedCategories } from "@/lib/seedData";

export const metadata = {
  title: "All Categories | STL WEAR",
};

export default function CategoriesPage() {
  const categories = getSeedCategories();
  return <CategoriesClient initialCategories={categories} />;
}
