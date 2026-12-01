"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { ActionError, toActionError, type ActionResult } from "@/lib/action-result";

function parseSlide(formData: FormData) {
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const image = get("image");
  if (!image) throw new ActionError("Please upload or choose a slide image.");
  let buttonLink = get("buttonLink") || null;
  if (buttonLink && !buttonLink.startsWith("/") && !/^https?:\/\//i.test(buttonLink)) {
    buttonLink = `/${buttonLink}`;
  }
  return {
    image,
    heading: get("heading") || null,
    subtext: get("subtext") || null,
    buttonText: get("buttonText") || null,
    buttonLink,
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
  };
}

function revalidate() {
  revalidatePath("/");
  revalidatePath("/admin/banners");
}

export async function createSlide(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = parseSlide(formData);
    const last = await prisma.bannerSlide.aggregate({ _max: { sortOrder: true } });
    await prisma.bannerSlide.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
    revalidate();
    return { ok: true };
  } catch (err) {
    return toActionError(err, "Could not add the slide. Please try again.");
  }
}

export async function updateSlide(id: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.bannerSlide.update({ where: { id }, data: parseSlide(formData) });
    revalidate();
    return { ok: true };
  } catch (err) {
    return toActionError(err, "Could not save the slide. Please try again.");
  }
}

export async function deleteSlide(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.bannerSlide.delete({ where: { id } });
    revalidate();
    return { ok: true };
  } catch (err) {
    return toActionError(err, "Could not delete the slide. Please try again.");
  }
}

export async function toggleSlide(id: string, isActive: boolean): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.bannerSlide.update({ where: { id }, data: { isActive } });
    revalidate();
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}

// Swap a slide with its neighbour to move it up (-1) or down (+1).
export async function moveSlide(id: string, direction: -1 | 1): Promise<ActionResult> {
  await requireAdmin();
  try {
    const slides = await prisma.bannerSlide.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true },
    });
    const index = slides.findIndex((s) => s.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= slides.length) return { ok: true };
    [slides[index], slides[target]] = [slides[target], slides[index]];
    // Re-number everything so order is always clean 0..n-1.
    await prisma.$transaction(
      slides.map((s, i) => prisma.bannerSlide.update({ where: { id: s.id }, data: { sortOrder: i } })),
    );
    revalidate();
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}
