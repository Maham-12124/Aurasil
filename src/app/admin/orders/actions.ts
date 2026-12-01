"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { orderStatuses, type OrderStatus } from "@/lib/order-types";
import { toActionError, type ActionResult } from "@/lib/action-result";

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await requireAdmin();

  if (!orderStatuses.includes(status)) {
    throw new Error("Invalid order status.");
  }

  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath("/admin/orders");
  revalidatePath("/orders");
}

export async function setOrderPaid(orderId: string, paid: boolean): Promise<ActionResult> {
  await requireAdmin();
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { orderNumber: true, paymentProofId: true, status: true },
    });
    if (!order) return { ok: false, error: "Order not found." };
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: paid ? "PAID" : order.paymentProofId ? "PROOF_SUBMITTED" : "UNPAID",
        // Verified payment moves a still-pending order forward.
        ...(paid && order.status === "PENDING" ? { status: "PROCESSING" as const } : {}),
      },
    });
    revalidatePath("/admin/orders");
    revalidatePath("/orders");
    revalidatePath(`/order/${order.orderNumber}`);
    return { ok: true };
  } catch (err) {
    return toActionError(err);
  }
}
