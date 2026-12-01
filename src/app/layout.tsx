import type { Metadata } from "next";
import { Playfair_Display, Poppins, Roboto_Slab } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AuthSessionProvider } from "@/components/session-provider";
import { getCategoryNames } from "@/lib/categories";
import { BRAND_NAME } from "@/lib/brand";

const robotoSlab = Roboto_Slab({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const playfair = Playfair_Display({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: `${BRAND_NAME} | Premium Handbags & Watches`,
  description: `${BRAND_NAME}: premium imported handbags and watches for women. What you see is exactly what you get.`,
};

async function loadCategories() {
  try {
    return await getCategoryNames();
  } catch (err) {
    // Never let a DB hiccup take down every page just because the nav
    // couldn't load its category links.
    console.error("[layout] could not load categories:", err);
    return [];
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await loadCategories();

  return (
    <html
      lang="en"
      className={`${robotoSlab.variable} ${poppins.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AuthSessionProvider>
          <SiteHeader categories={categories} />
          <main className="flex-1">{children}</main>
          <SiteFooter categories={categories} />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
