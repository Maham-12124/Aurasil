"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  id: string;
  image: string | null;
  heading: string | null;
  subtext: string | null;
  buttonText: string | null;
  buttonLink: string | null;
};

const AUTOPLAY_MS = 5500;

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  // 1 = moving forward (card enters from the right), -1 = backward (from the left).
  const [direction, setDirection] = useState<1 | -1>(1);
  // Bumped on every change so the active slide's animations replay.
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback(
    (target: number, dir: 1 | -1) => {
      setDirection(dir);
      setIndex(((target % count) + count) % count);
      setTick((t) => t + 1);
    },
    [count],
  );
  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, count, paused, next]);

  return (
    <section
      className="relative isolate overflow-hidden bg-beige"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
        touchX.current = null;
      }}
    >
      <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
        {slides.map((slide, i) => {
          const active = i === index;
          const hasText = slide.heading || slide.subtext || slide.buttonText;
          return (
            <div
              key={slide.id}
              className={cn(
                "absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out",
                active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
              )}
              aria-hidden={!active}
              aria-roledescription="slide"
            >
              {/* Image (slow zoom while active) */}
              <div className={cn("absolute inset-0", active && "hero-zoom")}>
                {slide.image ? (
                  <Image
                    src={slide.image}
                    alt={slide.heading ?? "Banner"}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#d9c9b0] via-[#bfa77c] to-[#8c7240]" />
                )}
              </div>

              {/* Soft shade on the text side so white text stays readable on any photo */}
              {hasText && (
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-transparent sm:bg-gradient-to-r sm:from-black/50 sm:via-black/15 sm:to-transparent" />
              )}

              {hasText && active && (
                <div className="absolute inset-x-0 top-6 flex justify-center px-4 sm:inset-y-0 sm:top-0 sm:items-center sm:justify-start sm:px-12 lg:px-24">
                  <div
                    key={`card-${tick}`}
                    className={cn(
                      "relative w-full max-w-md overflow-hidden rounded-2xl border border-white/30 bg-white/10 px-7 py-8 text-center text-white shadow-[0_8px_40px_rgba(0,0,0,0.25)] backdrop-blur-md backdrop-saturate-150 sm:px-10 sm:py-10 sm:text-left lg:max-w-lg",
                      direction === 1 ? "hero-in-next" : "hero-in-prev",
                    )}
                  >
                    {/* glass sheen */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/5 to-transparent" />
                    <div className="relative">
                      <span
                        className="hero-rise mx-auto block h-0.5 w-12 bg-gold sm:mx-0"
                        style={{ animationDelay: "120ms" }}
                      />
                      {slide.heading &&
                        (i === 0 ? (
                          <h1
                            className="hero-rise section-title mt-4 text-3xl leading-tight drop-shadow-sm sm:text-4xl lg:text-5xl"
                            style={{ animationDelay: "180ms" }}
                          >
                            {slide.heading}
                          </h1>
                        ) : (
                          <h2
                            className="hero-rise section-title mt-4 text-3xl leading-tight drop-shadow-sm sm:text-4xl lg:text-5xl"
                            style={{ animationDelay: "180ms" }}
                          >
                            {slide.heading}
                          </h2>
                        ))}
                      {slide.subtext && (
                        <p
                          className="hero-rise mt-3 text-sm font-light leading-relaxed text-white/90 sm:text-base"
                          style={{ animationDelay: "280ms" }}
                        >
                          {slide.subtext}
                        </p>
                      )}
                      {slide.buttonText && (
                        <div className="hero-rise mt-7" style={{ animationDelay: "380ms" }}>
                          <Link
                            href={slide.buttonLink || "/products"}
                            className="group inline-flex h-12 items-center gap-3 bg-gold px-8 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-lg transition-colors hover:bg-white hover:text-foreground"
                          >
                            {slide.buttonText}
                            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Image-only slide: make the whole slide clickable if a link is set. */}
              {!hasText && slide.buttonLink && (
                <Link
                  href={slide.buttonLink}
                  className="absolute inset-0"
                  aria-label="Open"
                  tabIndex={active ? 0 : -1}
                />
              )}
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/40 bg-white/15 p-2.5 text-white backdrop-blur-md transition hover:bg-white hover:text-foreground sm:block"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={next}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/40 bg-white/15 p-2.5 text-white backdrop-blur-md transition hover:bg-white hover:text-foreground sm:block"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Dots on the image */}
            <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => i !== index && go(i, i > index ? 1 : -1)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    i === index ? "w-10 bg-white" : "w-4 bg-white/50 hover:bg-white/80",
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
