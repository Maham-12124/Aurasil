import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 0;

export default async function CheckoutPage() {
  const s = await getSiteSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-border pb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">Almost There</p>
        <h1 className="section-title mt-2 text-3xl sm:text-4xl">Checkout</h1>
      </div>
      <Suspense>
        <CheckoutForm
          bankDetails={{
            bankName: s.bankName,
            accountTitle: s.accountTitle,
            accountNumber: s.accountNumber,
            iban: s.iban,
          }}
        />
      </Suspense>
    </div>
  );
}
