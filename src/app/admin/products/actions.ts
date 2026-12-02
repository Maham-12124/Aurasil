"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";
import { formatPrice, type Collection } from "@/lib/product-types";
import { ActionError, toActionError, type ActionResult } from "@/lib/action-result";
import { BRAND_NAME } from "@/lib/brand";

const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

const KNOWN_COLLECTIONS: Collection[] = ["quiet-luxury-daily", "desi-wedding-essentials"];

function parseProductForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const category = String(formData.get("category") ?? "").trim();
  const price = Number(formData.get("price"));
  const compareAtPriceRaw = String(formData.get("compareAtPrice") ?? "").trim();
  const compareAtPrice = compareAtPriceRaw ? Number(compareAtPriceRaw) : null;
  const image = String(formData.get("image") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const finish = String(formData.get("finish") ?? "").trim();
  const stock = Number(formData.get("stock") ?? 0);
  const isNewRaw = formData.get("isNew");
  const isNew = isNewRaw === "on" || isNewRaw === "true";
  const collections = formData
    .getAll("collections")
    .map(String)
    .filter((c): c is Collection => KNOWN_COLLECTIONS.includes(c as Collection));

  if (!name) throw new ActionError("Product name is required.");
  if (!slug) throw new ActionError("Slug is required.");
  if (!category) throw new ActionError("Please choose a category (add one under Categories first).");
  if (!Number.isFinite(price) || price <= 0) throw new ActionError("Price must be a positive number.");
  if (!image) throw new ActionError("Please upload or choose a product image.");
  if (!description) throw new ActionError("Description is required.");
  if (!finish) throw new ActionError("Finish / material is required.");
  if (!Number.isFinite(stock) || stock < 0) throw new ActionError("Stock must be zero or more.");
  if (compareAtPrice != null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) {
    throw new ActionError(
      "For a sale, the Original Price must be higher than the Price (sale price). Leave it empty if the product is not on sale.",
    );
  }

  return {
    name,
    slug,
    category,
    price: Math.round(price),
    compareAtPrice: compareAtPrice && Number.isFinite(compareAtPrice) ? Math.round(compareAtPrice) : null,
    image,
    description,
    finish,
    stock: Math.round(stock),
    isNew,
    collections,
  };
}

function revalidateStorefront(...slugs: (string | undefined)[]) {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  for (const slug of slugs) if (slug) revalidatePath(`/products/${slug}`);
}

async function notifySubscribersOfNewProduct(product: { name: string; slug: string; price: number }) {
  const subscribers = await prisma.newsletterSubscriber.findMany({ select: { email: true } });
  if (!subscribers.length) return;

  const results = await Promise.allSettled(
    subscribers.map((subscriber) =>
      sendMail({
        to: subscriber.email,
        subject: `New arrival at ${BRAND_NAME}: ${product.name}`,
        html: `
          <p>Something new just landed at ${BRAND_NAME}:</p>
          <h2>${product.name}</h2>
          <p>${formatPrice(product.price)}</p>
          <p><a href="${SITE_URL}/products/${product.slug}">View it here</a></p>
        `,
      }),
    ),
  );
  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("New-product subscriber email failed:", result.reason);
    }
  });
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = parseProductForm(formData);
    const product = await prisma.product.create({ data });
    revalidateStorefront(data.slug);
    // Send subscriber emails after the response so a slow/blocked SMTP server
    // can never make saving a product hang or fail.
    after(() => notifySubscribersOfNewProduct(product).catch((e) => console.error(e)));
  } catch (err) {
    return toActionError(err);
  }
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = parseProductForm(formData);
    const before = await prisma.product.findUnique({ where: { id }, select: { slug: true } });
    if (!before) throw new ActionError("This product no longer exists.");
    await prisma.product.update({ where: { id }, data });
    revalidateStorefront(before.slug, data.slug);
  } catch (err) {
    return toActionError(err);
  }
  redirect("/admin/products");
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const product = await prisma.product.delete({ where: { id } });
    revalidateStorefront(product.slug);
    return { ok: true };
  } catch (err) {
    return toActionError(err, "Could not delete this product. Please try again.");
  }
}
