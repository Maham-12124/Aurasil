"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { CartDrawer } from "@/components/cart-drawer";
import { TopBar } from "@/components/top-bar";
import { SearchBar } from "@/components/search-bar";
import { BrandLogo } from "@/components/brand-logo";
import { cartCount, useCartStore } from "@/lib/cart-store";
import { wishlistCount, useWishlistStore } from "@/lib/wishlist-store";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string; blink?: boolean };

export function SiteHeader({ categories = [] }: { categories?: string[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lines = useCartStore((s) => s.lines);
  const openCart = useCartStore((s) => s.open);
  const wishlistItems = useWishlistStore((s) => s.items);
  const { data: session, status } = useSession();

  useEffect(() => setMounted(true), []);

  // Category links come from the database, so categories added / deleted in
  // the admin panel show up here automatically.
  const navLinks: NavLink[] = [
    { href: "/products", label: "Shop All" },
    ...categories.map((c) => ({ href: `/products?category=${encodeURIComponent(c)}`, label: c })),
    { href: "/products?sale=true", label: "Sale", blink: true },
  ];

  const signedIn = mounted && status === "authenticated" && !!session?.user;

  return (
    <>
      <TopBar />
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          {/* Left: menu + account */}
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {signedIn ? (
              <div className="relative">
                <button
                  onClick={() => setAccountOpen((o) => !o)}
                  className="flex items-center gap-1.5"
                  aria-label="Account menu"
                >
                  <User className="h-5 w-5" />
                  <span className="hidden text-xs uppercase tracking-widest lg:inline">Account</span>
                </button>
                {accountOpen && (
                  <div className="absolute left-0 top-8 z-50 w-52 border border-border bg-white p-3 shadow-md">
                    <p className="truncate text-sm">{session!.user!.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{session!.user!.email}</p>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="mt-3 block w-full border border-border py-1.5 text-center text-xs uppercase tracking-widest hover:bg-muted"
                    >
                      My Orders
                    </Link>
                    {session!.user!.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="mt-2 block w-full border border-primary py-1.5 text-center text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                      className="mt-2 w-full border border-border py-1.5 text-xs uppercase tracking-widest hover:bg-muted"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-1.5 hover:text-primary" aria-label="Sign in">
                <User className="h-5 w-5" />
                <span className="hidden text-xs uppercase tracking-widest lg:inline">Sign In</span>
              </Link>
            )}
          </div>

          {/* Centre: logo */}
          <Link href="/" aria-label="Felicity by Fatima home" className="justify-self-center">
            <BrandLogo />
          </Link>

          {/* Right: search, wishlist, cart */}
          <div className="flex items-center justify-end gap-4 sm:gap-5">
            <SearchBar />

            <Link href="/wishlist" className="relative hidden sm:block" aria-label="Open wishlist">
              <Heart className="h-5 w-5" />
              {mounted && wishlistCount(wishlistItems) > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[10px] text-white">
                  {wishlistCount(wishlistItems)}
                </span>
              )}
            </Link>

            <button onClick={openCart} className="relative" aria-label="Open cart">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
              {mounted && cartCount(lines) > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-foreground text-[10px] text-white">
                  {cartCount(lines)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop nav under the logo row */}
        <nav className="hidden justify-center gap-8 border-t border-border/60 py-3 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-xs uppercase tracking-[0.18em] transition-colors",
                link.blink ? "animate-blink font-medium text-primary" : "text-foreground hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-border px-4 py-4 lg:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "py-2 text-sm uppercase tracking-widest",
                  link.blink ? "animate-blink font-medium text-primary" : "text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="py-2 text-sm uppercase tracking-widest text-foreground sm:hidden"
            >
              Wishlist
            </Link>
          </nav>
        )}
      </header>
      <CartDrawer />
    </>
  );
}
