import { Suspense } from "react";
import { ProductsGrid } from "@/components/products-grid";
import { getAllProducts } from "@/lib/products";
import { getCategoryNames } from "@/lib/categories";

export const revalidate = 0;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [products, categories, params] = await Promise.all([
    getAllProducts(),
    getCategoryNames(),
    searchParams,
  ]);
  const title = params.sale === "true" ? "Sale" : params.new === "true" ? "New Arrivals" : "Shop All";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-border pb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">The Full Collection</p>
        <h1 className="mt-2 font-heading text-4xl">{title}</h1>
      </div>
      <Suspense>
        <ProductsGrid products={products} categories={categories} />
      </Suspense>
    </div>
  );
}
