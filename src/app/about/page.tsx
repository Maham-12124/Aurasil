import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME } from "@/lib/brand";

export const metadata = {
  title: `About Us | ${BRAND_NAME}`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-border pb-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">Our Story</p>
        <h1 className="section-title mt-2 text-3xl sm:text-4xl">About {BRAND_NAME}</h1>
      </div>

      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src="/images/products/product-25.jpg"
            alt={`${BRAND_NAME} collection`}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="font-heading text-2xl leading-snug">
            What you see is exactly what you get.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {BRAND_NAME} brings you premium imported handbags and watches,
            chosen to elevate your everyday look, from office days to
            weddings and everything in between.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We photograph every piece honestly, so the bag or watch you fall
            for online is exactly the one that arrives at your door.
            We&apos;re based in Lahore, Pakistan, and deliver nationwide.
          </p>
          <Button
            nativeButton={false}
            className="mt-6 uppercase tracking-widest"
            render={<Link href="/products">Shop The Collection</Link>}
          />
        </div>
      </div>

      <div className="mt-16 grid gap-8 border-t border-border pt-12 sm:grid-cols-3">
        <div>
          <h3 className="font-heading text-lg">Premium Imported</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Carefully sourced handbags and watches with quality you can feel.
          </p>
        </div>
        <div>
          <h3 className="font-heading text-lg">True to Picture</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Real photos and honest descriptions, with no surprises at delivery.
          </p>
        </div>
        <div>
          <h3 className="font-heading text-lg">Here to Help</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Chat with us on WhatsApp for sizing, colours or order help.
          </p>
        </div>
      </div>
    </div>
  );
}
