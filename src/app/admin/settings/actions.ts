"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { SETTINGS_ID } from "@/lib/site-settings";
import { ActionError, toActionError, type ActionResult } from "@/lib/action-result";

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function saveBankSettings(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const data = {
      bankName: field(formData, "bankName"),
      accountTitle: field(formData, "accountTitle"),
      accountNumber: field(formData, "accountNumber"),
      iban: field(formData, "iban").replace(/\s+/g, "").toUpperCase(),
    };
    if (!data.bankName || !data.accountTitle || !data.accountNumber || !data.iban) {
      throw new ActionError("All bank fields are required.");
    }
    await prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      update: data,
      create: { id: SETTINGS_ID, ...data },
    });
    revalidatePath("/checkout");
    revalidatePath("/payment-method");
    revalidatePath("/order/[orderNumber]", "page");
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return toActionError(err, "Could not save bank details. Please try again.");
  }
}
