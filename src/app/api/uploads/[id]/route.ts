import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await prisma.uploadedImage.findUnique({
    where: { id },
    select: { data: true, mimeType: true, isPrivate: true },
  });

  // Payment-proof screenshots are private: only admins can view them, via
  // /api/admin/uploads/[id].
  if (!image || image.isPrivate) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
