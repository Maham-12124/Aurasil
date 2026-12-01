// Adds starter homepage banner slides. Safe to re-run: does nothing if any
// slides already exist. Run with: npx tsx scripts/seed-banners.mts
import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: ".env.local" });
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const slides = [
  {
    image: "/images/banners/handbag-teal.jpg",
    heading: "Women",
    subtext: "Elevate your look with premium imported bags",
    buttonText: "Shop Now",
    buttonLink: "/products",
  },
  {
    image: "/images/banners/handbag-pink.jpg",
    heading: "New Arrivals",
    subtext: "Fresh styles just landed, made to turn heads",
    buttonText: "Shop New",
    buttonLink: "/products?new=true",
  },
  {
    image: "/images/banners/watch-rose-gold.jpg",
    heading: "Timeless Watches",
    subtext: "Elegant watches to complete every look",
    buttonText: "Shop Watches",
    buttonLink: "/products",
  },
];

const existing = await prisma.bannerSlide.count();
if (existing > 0) {
  console.log(`Skipped: ${existing} slide(s) already exist.`);
} else {
  await prisma.bannerSlide.createMany({
    data: slides.map((s, i) => ({ ...s, sortOrder: i, isActive: true })),
  });
  console.log(`Added ${slides.length} banner slides.`);
}
await prisma.$disconnect();
