import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Admin-only image endpoint: serves private uploads (payment-proof screenshots)
// as well as public ones.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const image = await prisma.uploadedImage.findUnique({
    where: { id },
    select: { data: true, mimeType: true },
  });
  if (!image) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "private, no-store",
    },
  });
}
