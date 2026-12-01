"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ImagePicker } from "@/components/admin/image-picker";
import {
  createSlide,
  deleteSlide,
  moveSlide,
  toggleSlide,
  updateSlide,
} from "@/app/admin/banners/actions";
import type { ActionResult } from "@/lib/action-result";

export type AdminSlide = {
  id: string;
  image: string;
  heading: string | null;
  subtext: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  isActive: boolean;
};

function SlideForm({
  slide,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  slide?: AdminSlide;
  submitLabel: string;
  onSubmit: (fd: FormData) => Promise<ActionResult>;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await onSubmit(fd);
        if (!result.ok) return setError(result.error);
        if (!slide) setFormKey((k) => k + 1); // clear the "add" form
        onCancel?.();
        router.refresh();
      } catch {
        setError("Could not save. Check your connection and try again.");
      }
    });
  }

  return (
    <form key={formKey} onSubmit={handle} className="space-y-4">
      <div className="space-y-2">
        <Label>Slide image</Label>
        <p className="text-xs text-muted-foreground">
          Wide image works best (e.g. 1600×900). JPG/PNG/WebP up to 4MB.
        </p>
        <ImagePicker name="image" defaultValue={slide?.image} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Heading (top text)</Label>
          <Input name="heading" defaultValue={slide?.heading ?? ""} placeholder="WOMEN" />
        </div>
        <div className="space-y-2">
          <Label>Text under heading</Label>
          <Input
            name="subtext"
            defaultValue={slide?.subtext ?? ""}
            placeholder="Elevate your look with premium imported bags"
          />
        </div>
        <div className="space-y-2">
          <Label>Button text</Label>
          <Input name="buttonText" defaultValue={slide?.buttonText ?? "Shop Now"} placeholder="Shop Now" />
        </div>
        <div className="space-y-2">
          <Label>Button link</Label>
          <Input
            name="buttonLink"
            defaultValue={slide?.buttonLink ?? "/products"}
            placeholder="/products?category=Handbags"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={slide?.isActive ?? true} className="h-4 w-4 accent-[#a88b4f]" />
        Show this slide on the homepage
      </label>
      <p className="text-xs text-muted-foreground">
        Leave heading, text or button empty to hide them. If everything is empty, only the image is shown.
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={isPending} className="px-6 uppercase tracking-widest">
          {isPending ? "Saving…" : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="uppercase tracking-widest">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function SlideRow({ slide, index, total }: { slide: AdminSlide; index: number; total: number }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(fn: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await fn();
        if (!result.ok) return setError(result.error);
        router.refresh();
      } catch {
        setError("Something went wrong. Try again.");
      }
    });
  }

  if (editing) {
    return (
      <li className="border border-primary p-4">
        <SlideForm
          slide={slide}
          submitLabel="Save Slide"
          onSubmit={(fd) => updateSlide(slide.id, fd)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-4 border border-border p-4 sm:flex-row sm:items-center">
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted sm:w-48">
        <Image src={slide.image} alt={slide.heading ?? "Slide"} fill sizes="200px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-heading text-base uppercase">{slide.heading || <em className="text-muted-foreground">No heading</em>}</p>
        {slide.subtext && <p className="mt-1 text-muted-foreground">{slide.subtext}</p>}
        {slide.buttonText && (
          <p className="mt-1 text-xs text-muted-foreground">
            Button: <strong>{slide.buttonText}</strong> → {slide.buttonLink || "/products"}
          </p>
        )}
        <span
          className={`mt-2 inline-block border px-2 py-0.5 text-[10px] uppercase tracking-widest ${
            slide.isActive ? "border-green-700 text-green-800" : "border-border text-muted-foreground"
          }`}
        >
          {slide.isActive ? "Visible" : "Hidden"}
        </span>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
        <div className="flex gap-1">
          <button
            onClick={() => run(() => moveSlide(slide.id, -1))}
            disabled={isPending || index === 0}
            aria-label="Move up"
            className="border border-border p-1.5 hover:bg-muted disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            onClick={() => run(() => moveSlide(slide.id, 1))}
            disabled={isPending || index === total - 1}
            aria-label="Move down"
            className="border border-border p-1.5 hover:bg-muted disabled:opacity-30"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
        <div className="flex gap-3 text-xs uppercase tracking-widest">
          <button onClick={() => setEditing(true)} className="text-primary hover:underline">
            Edit
          </button>
          <button
            onClick={() => run(() => toggleSlide(slide.id, !slide.isActive))}
            disabled={isPending}
            className="hover:underline disabled:opacity-50"
          >
            {slide.isActive ? "Hide" : "Show"}
          </button>
          <button
            onClick={() => {
              if (confirm("Delete this slide?")) run(() => deleteSlide(slide.id));
            }}
            disabled={isPending}
            className="text-destructive hover:underline disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

export function BannerSlidesManager({ slides }: { slides: AdminSlide[] }) {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="section-title text-lg">Slides ({slides.length})</h2>
        {slides.length === 0 ? (
          <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">
            No slides yet. The homepage shows a default banner until you add one below.
          </p>
        ) : (
          <ul className="space-y-3">
            {slides.map((s, i) => (
              <SlideRow key={s.id} slide={s} index={i} total={slides.length} />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="section-title text-lg">Add New Slide</h2>
        <div className="max-w-3xl border border-border p-5">
          <SlideForm submitLabel="+ Add Slide" onSubmit={createSlide} />
        </div>
      </section>
    </div>
  );
}
