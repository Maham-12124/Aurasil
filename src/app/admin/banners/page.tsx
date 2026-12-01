import { getAllSlides } from "@/lib/banners";
import { BannerSlidesManager } from "@/components/admin/banner-slides-manager";

export const revalidate = 0;

export default async function AdminBannersPage() {
  const slides = await getAllSlides();

  return (
    <div>
      <h1 className="font-heading text-3xl">Homepage Banners</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        These slides rotate in the carousel at the top of the homepage. Add images, set the heading, text and
        button for each slide, reorder them with the arrows, or hide a slide without deleting it.
      </p>
      <div className="mt-8">
        <BannerSlidesManager
          slides={slides.map((s) => ({
            id: s.id,
            image: s.image,
            heading: s.heading,
            subtext: s.subtext,
            buttonText: s.buttonText,
            buttonLink: s.buttonLink,
            isActive: s.isActive,
          }))}
        />
      </div>
    </div>
  );
}
