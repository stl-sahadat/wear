import React from "react";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getSeedProductById, getSeedProducts, getSeedRelatedProducts } from "@/lib/seedData";

export function generateStaticParams() {
  const { data } = getSeedProducts({ limit: 100 });
  return data.map((product) => ({
    id: product._id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getSeedProductById(id);
  if (!product) return { title: "Product Details | STL WEAR" };
  return {
    title: `${product.name} | STL WEAR`,
    description: `${product.name} - 100% Organic Fine Cotton ~220 GSM Oversized Drop Shoulder T-Shirt from STL WEAR.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getSeedProductById(id);
  if (!product) notFound();

  const related = getSeedRelatedProducts(id, 8);
  return <ProductDetailClient product={product} relatedProducts={related} />;
}
