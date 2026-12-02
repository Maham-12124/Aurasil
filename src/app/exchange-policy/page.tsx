import { LegalPage } from "@/components/legal-page";
import { BRAND_NAME } from "@/lib/brand";

export const metadata = {
  title: `Exchange Policy | ${BRAND_NAME}`,
};

export default function ExchangePolicyPage() {
  return (
    <LegalPage kicker="After Your Order" title="Exchange Policy">
      <div>
        <h2>1. For Damaged Product</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Exchange will only be possible if you make a video while opening your parcel.</li>
          <li>Without an opening video, we cannot accept any damage claim.</li>
          <li>In case of damage, you must inform us on the Same Day.</li>
          <li>Your replacement will be delivered to you within 4 to 5 days.</li>
          <li>The same rider who delivers your new piece will pick up the damaged piece from you.</li>
        </ul>
      </div>

      <div>
        <h2>2. For Color Change / Exchange</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>If you want to change the color, the Exchange Charges will be Rs. 650.</li>
          <li>This includes both Return and Exchange.</li>
        </ul>
      </div>

      <div>
        <p>Thank you for trusting us!</p>
        <p>Felicity By Fatima</p>
      </div>
    </LegalPage>
  );
}
