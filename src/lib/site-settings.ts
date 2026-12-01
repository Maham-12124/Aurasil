import "server-only";
import { prisma } from "@/lib/prisma";

export type SiteSettingsData = {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  bankName: "Bank of Punjab",
  accountTitle: "Fatima Yaqoob",
  accountNumber: "6010054872700016",
  iban: "PK71BPUN6010054872700016",
};

export const SETTINGS_ID = "default";

// Read-only: never writes on a page view. Falls back to defaults when the row
// doesn't exist yet (or the table hasn't been created by `prisma db push`).
export async function getSiteSettings(): Promise<SiteSettingsData> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
    if (!row) return DEFAULT_SITE_SETTINGS;
    return {
      bankName: row.bankName,
      accountTitle: row.accountTitle,
      accountNumber: row.accountNumber,
      iban: row.iban,
    };
  } catch (err) {
    console.error("[site-settings] falling back to defaults:", err);
    return DEFAULT_SITE_SETTINGS;
  }
}
