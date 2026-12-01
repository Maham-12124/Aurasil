"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MessageCircle, Star, X } from "lucide-react";
import { WHATSAPP_LINK } from "@/lib/brand";

// Real customer messages (WhatsApp / TikTok), lightly cleaned up for reading.
const QUOTES = [
  {
    text: "They hold their shape effortlessly and look far more expensive than they actually are! Thank you.",
    source: "Verified customer · WhatsApp",
  },
  {
    text: "Received my parcel, it's very good quality, I'm very happy. Maine aap se pehle bhi kaafi saare bags order kiye hain, MashaAllah sab ki quality bohat bohat achi hai sister.",
    source: "Repeat customer · WhatsApp",
  },
  {
    text: "Sister bag bohat acha tha, thank you! Jaisa aap ne bataya waisa hi hai.",
    source: "Verified customer · TikTok",
  },
  {
    text: "Mam thank you so much. Har baar ki tarah satisfied, Alhamdulillah.",
    source: "Repeat customer · WhatsApp",
  },
];

// Screenshots shared by customers.
const SCREENSHOTS = [1, 2, 3, 4, 5].map((n) => ({
  src: `/images/feedback/feedback-${n}.jpg`,
  alt: `Customer feedback screenshot ${n}`,
}));

export function Testimonials() {
  const [open, setOpen] = useState<number | null>(null);
  const count = SCREENSHOTS.length;

  useEffect(() => {
    if (open === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % count));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + count) % count));
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, count]);

  return (
    <section className="bg-muted py-20" aria-labelledby="feedback-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 id="feedback-heading" className="section-title text-2xl sm:text-3xl">
            Customer Feedback
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Real messages from our happy customers. What you see is exactly what you get.
          </p>
        </div>

        {/* Quotes */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {QUOTES.map((q) => (
            <figure key={q.text} className="flex flex-col border border-border bg-white p-6">
              <div className="flex gap-0.5 text-gold" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/85">
                &ldquo;{q.text}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">
                {q.source}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Screenshot gallery */}
        <div className="mt-14">
          <p className="mb-5 text-center text-xs uppercase tracking-[0.25em] text-foreground/70">
            Straight from our inbox. Tap to view
          </p>
          <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {SCREENSHOTS.map((shot, i) => (
              <button
                key={shot.src}
                onClick={() => setOpen(i)}
                className="group relative aspect-[3/5] w-[62%] shrink-0 snap-center overflow-hidden border border-border bg-[#111] sm:w-auto"
                aria-label={`Open ${shot.alt}`}
              >
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 62vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 bg-primary px-8 text-sm uppercase tracking-[0.2em] text-primary-foreground hover:bg-gold-dark"
          >
            <MessageCircle className="h-4 w-4" />
            Chat with us
          </a>
        </div>
      </div>

      {/* Lightbox */}
      {open !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Customer feedback screenshot"
          onClick={() => setOpen(null)}
        >
          <div className="relative h-[85vh] w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <Image
              src={SCREENSHOTS[open].src}
              alt={SCREENSHOTS[open].alt}
              fill
              sizes="(min-width: 640px) 28rem, 100vw"
              className="object-contain"
            />
          </div>
          <button
            onClick={() => setOpen(null)}
            aria-label="Close"
            className="absolute right-4 top-4 bg-white/90 p-2 text-foreground hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open - 1 + count) % count);
            }}
            aria-label="Previous"
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 p-2 text-foreground hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpen((open + 1) % count);
            }}
            aria-label="Next"
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 p-2 text-foreground hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
