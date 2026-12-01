import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { CategoryShowcase, type ShowcaseCategory } from "@/components/category-showcase";
import { SaleCarousel } from "@/components/sale-carousel";
import { Testimonials } from "@/components/testimonials";
import { getAllProducts, getProductsByCollection, type Product } from "@/lib/products";
import { getAllCategories } from "@/lib/categories";
import { getActiveSlides } from "@/lib/banners";
import { HeroCarousel } from "@/components/hero-carousel";
import { BRAND_NAME } from "@/lib/brand";

export const revalidate = 0;

export default async function Home() {
  const [allProducts, dailyWearAll, weddingEssentialsAll, categories, slides] = await Promise.all([
    getAllProducts(),
    getProductsByCollection("quiet-luxury-daily"),
    getProductsByCollection("desi-wedding-essentials"),
    getAllCategories(),
    getActiveSlides(),
  ]);
  const storyImage = slides.find((s) => s.image)?.image ?? "/images/products/product-25.jpg";

  const newArrivals = allProducts.filter((p) => p.isNew);
  const dailyWear = dailyWearAll.slice(0, 4);
  const weddingEssentials = weddingEssentialsAll.slice(0, 4);
  const onSale = allProducts.filter(
    (p) => p.compareAtPrice != null && p.compareAtPrice > p.price,
  );

  const categoryShowcase: ShowcaseCategory[] = categories.map((category) => ({
    label: category.name,
    href: `/products?category=${encodeURIComponent(category.name)}`,
    image:
      category.image ??
      allProducts.find((p) => p.category === category.name)?.image ??
      "/images/products/product-01.jpg",
  }));

  return (
    // -mb-24 cancels the footer's top margin so the feedback section meets the footer.
    <div className="-mb-24">
      {/* Banner carousel: slides are managed in Admin -> Banners */}
      <HeroCarousel slides={slides} />

      {/* Shop by Category */}
      <section className="py-16">
        <div className="mx-auto mb-8 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="section-title text-2xl sm:text-3xl">Accessorize Your Style</h2>
          <p className="mt-2 text-sm text-muted-foreground">Everything you need to complete the look</p>
        </div>
        <CategoryShowcase categories={categoryShowcase} />
      </section>

      {/* New Arrivals: light background, dark product cards */}
      <section className="bg-muted">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="section-title text-2xl sm:text-3xl">New Arrivals</h2>
            <p className="mt-2 text-sm text-muted-foreground">Just landed at {BRAND_NAME}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {(newArrivals.length ? newArrivals : allProducts.slice(0, 8)).map((product) => (
              <ProductCard key={product.id} product={product} variant="dark" />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button
              nativeButton={false}
              className="h-11 px-8 uppercase tracking-[0.2em] hover:bg-gold-dark"
              render={<Link href="/products">Shop All</Link>}
            />
          </div>
        </div>
      </section>

      {/* Sale */}
      {onSale.length > 0 && (
        <section className="bg-gingham relative py-16">
          <SaleCarousel products={onSale} />
        </section>
      )}

      {/* Featured Collections */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="section-title text-2xl sm:text-3xl">Featured Collections</h2>
            <p className="mt-2 text-sm text-muted-foreground">Shop by look</p>
          </div>

          <div className="grid gap-10 md:grid-cols-2">
            <CollectionBlock
              title="Everyday Essentials"
              description="Easy, elegant bags and watches made for every day, from office to errands."
              href="/products"
              products={dailyWear}
            />
            <CollectionBlock
              title="Occasion Edit"
              description="Statement pieces for weddings, dinners and every moment worth dressing up for."
              href="/products"
              products={weddingEssentials}
            />
          </div>
        </div>
      </section>

      {/* Editorial strip */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-square overflow-hidden bg-muted">
            <Image
              src={storyImage}
              alt={`${BRAND_NAME} collection`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="max-w-md">
            <p className="text-xs uppercase tracking-[0.3em] text-primary">Our Story</p>
            <h2 className="section-title mt-2 text-2xl leading-snug sm:text-3xl">
              What you see is exactly what you get
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              At {BRAND_NAME} we hand-pick premium imported handbags and watches, photograph them honestly
              and deliver them across Pakistan, so the piece you fall for online is exactly the piece that
              arrives at your door.
            </p>
            <Button
              nativeButton={false}
              className="mt-6 h-11 px-8 uppercase tracking-[0.2em] hover:bg-gold-dark"
              render={<Link href="/products">Explore The Collection</Link>}
            />
          </div>
        </div>
      </section>

      {/* Customer feedback, sits directly above the footer */}
      <Testimonials />
    </div>
  );
}

function CollectionBlock({
  title,
  description,
  href,
  products,
}: {
  title: string;
  description: string;
  href: string;
  products: Product[];
}) {
  return (
    <div className="border border-border bg-white p-6">
      <h3 className="section-title text-lg">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="relative block aspect-square overflow-hidden bg-muted"
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="150px"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </Link>
        ))}
      </div>
      <Link
        href={href}
        className="mt-6 inline-block text-xs uppercase tracking-widest text-primary"
      >
        Shop the Look →
      </Link>
    </div>
  );
}
