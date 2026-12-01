import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { BankSettingsForm } from "@/components/admin/settings-forms";

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const s = await getSiteSettings();

  return (
    <div className="space-y-12">
      <div>
        <h1 className="font-heading text-3xl">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bank details customers see for bank transfer payments. Homepage banner slides are managed under{" "}
          <Link href="/admin/banners" className="text-primary hover:underline">
            Banners
          </Link>
          .
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="section-title text-lg">Bank Transfer Details</h2>
        <BankSettingsForm
          bankName={s.bankName}
          accountTitle={s.accountTitle}
          accountNumber={s.accountNumber}
          iban={s.iban}
        />
      </section>
    </div>
  );
}
