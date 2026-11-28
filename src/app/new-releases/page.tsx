import React from "react";
import { NewReleasesClient } from "@/components/NewReleasesClient";
import { getSeedProducts } from "@/lib/seedData";

export const metadata = {
  title: "New Releases | STL WEAR",
};

export default function NewReleasesPage() {
  const { data: products } = getSeedProducts({
    limit: 40,
    sortBy: "createdAt",
    sortOrder: "desc",
    newReleasesOnly: true,
  });

  return <NewReleasesClient initialProducts={products} />;
}
