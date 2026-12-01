import "server-only";
import { prisma } from "@/lib/prisma";

export type Slide = {
  id: string;
  image: string | null;
  heading: string | null;
  subtext: string | null;
  buttonText: string | null;
  buttonLink: string | null;
};

// Shown when the admin hasn't added any slides yet.
export const FALLBACK_SLIDE: Slide = {
  id: "fallback",
  image: null,
  heading: "Women",
  subtext: "Elevate your look with premium imported bags & watches",
  buttonText: "Shop Now",
  buttonLink: "/products",
};

export async function getActiveSlides(): Promise<Slide[]> {
  try {
    const rows = await prisma.bannerSlide.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.length ? rows : [FALLBACK_SLIDE];
  } catch (err) {
    console.error("[banners] falling back to default slide:", err);
    return [FALLBACK_SLIDE];
  }
}

export function getAllSlides() {
  return prisma.bannerSlide.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}
