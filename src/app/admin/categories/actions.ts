"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { ActionError, toActionError, type ActionResult } from "@/lib/action-result";

function revalidateCategoryPages() {
  // "layout" so the header / footer category links (rendered from the root
  // layout) refresh on every page, not just the homepage.
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
}

export async function createCategory(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const name = String(formData.get("name") ?? "").trim();
    const image = String(formData.get("image") ?? "").trim() || null;
    if (!name) throw new ActionError("Category name is required.");

    const existing = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (existing) throw new ActionError(`"${existing.name}" already exists.`);

    await prisma.category.create({ data: { name, image } });
    revalidateCategoryPages();
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}

export async function renameCategory(id: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const name = String(formData.get("name") ?? "").trim();
    const image = String(formData.get("image") ?? "").trim() || null;
    if (!name) throw new ActionError("Category name is required.");

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) throw new ActionError("Category not found. Refresh the page.");

    const existing = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (existing && existing.id !== id) throw new ActionError(`"${existing.name}" already exists.`);

    await prisma.$transaction([
      prisma.category.update({ where: { id }, data: { name, image } }),
      prisma.product.updateMany({ where: { category: category.name }, data: { category: name } }),
    ]);
    revalidateCategoryPages();
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) throw new ActionError("Category not found. Refresh the page.");

    const productCount = await prisma.product.count({ where: { category: category.name } });
    if (productCount > 0) {
      throw new ActionError(
        `Can't delete "${category.name}": ${productCount} product(s) still use it. Move those products to another category or delete them first.`,
      );
    }

    await prisma.category.delete({ where: { id } });
    revalidateCategoryPages();
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}
