import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 4 * 1024 * 1024; // 4MB (stays under Vercel's 4.5MB body limit)
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

// A customer uploads a screenshot of their bank transfer for a BANK_TRANSFER
// order. Access uses the same rule as the order page: matching checkout email,
// or the signed-in owner of the order.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params;
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  const email = String(formData?.get("email") ?? "").trim().toLowerCase();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { id: true, email: true, userId: true, paymentMethod: true, paymentStatus: true, paymentProofId: true },
  });
  const session = await auth();
  const authorized =
    order &&
    ((email && order.email.toLowerCase() === email) ||
      (session?.user?.id && session.user.id === order.userId));
  if (!order || !authorized) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.paymentMethod !== "BANK_TRANSFER") {
    return NextResponse.json({ error: "This order is not a bank transfer order." }, { status: 400 });
  }
  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ error: "Payment for this order is already verified." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please choose a screenshot to upload." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Please upload a JPG, PNG or WEBP image." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 4MB." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  await prisma.$transaction(async (tx) => {
    const image = await tx.uploadedImage.create({
      data: { data: buffer, mimeType: file.type, isPrivate: true },
      select: { id: true },
    });
    await tx.order.update({
      where: { id: order.id },
      data: { paymentProofId: image.id, paymentStatus: "PROOF_SUBMITTED" },
    });
    // Replacing an earlier screenshot: drop the old one.
    if (order.paymentProofId) {
      await tx.uploadedImage.deleteMany({ where: { id: order.paymentProofId, isPrivate: true } });
    }
  });

  revalidatePath(`/order/${orderNumber}`);
  revalidatePath("/admin/orders");
  return NextResponse.json({ ok: true }, { status: 201 });
}
