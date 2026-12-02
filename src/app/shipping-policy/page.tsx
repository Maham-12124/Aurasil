import { LegalPage } from "@/components/legal-page";
import { BRAND_NAME, DELIVERY_CHARGE } from "@/lib/brand";

export const metadata = {
  title: `Shipping Policy | ${BRAND_NAME}`,
};

export default function ShippingPolicyPage() {
  return (
    <LegalPage kicker="Delivery" title="Shipping Policy">
      <div>
        <h2>Processing Time</h2>
        <p>
          Orders are processed within 1–2 business days of being placed. You&apos;ll
          receive updates as your order moves from Pending to Shipped.
        </p>
      </div>

      <div>
        <h2>Delivery Time</h2>
        <p>
          Orders typically arrive within 2–4 business days for major cities
          and 4–7 business days for other areas across Pakistan, once
          shipped.
        </p>
      </div>

      <div>
        <h2>Shipping Charges</h2>
        <p>
          A flat delivery charge of Rs {DELIVERY_CHARGE} applies to every order,
          nationwide. It is added at checkout, so the total shown there is the
          total you pay.
        </p>
      </div>

      <div>
        <h2>Order Tracking</h2>
        <p>
          Every order gets a unique Order Number at checkout. Track its
          status anytime from the Track Order page or, if you&apos;re signed in,
          from My Orders in your account menu.
        </p>
      </div>
    </LegalPage>
  );
}
