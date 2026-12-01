"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setOrderPaid } from "@/app/admin/orders/actions";

const LABELS: Record<string, { text: string; className: string }> = {
  UNPAID: { text: "Unpaid", className: "border-border text-muted-foreground" },
  PROOF_SUBMITTED: { text: "Proof submitted", className: "border-gold bg-gold/10 text-gold-dark" },
  PAID: { text: "Paid", className: "border-green-700 bg-green-50 text-green-800" },
};

export function PaymentCell({
  orderId,
  paymentMethod,
  paymentStatus,
  paymentProofId,
}: {
  orderId: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentProofId: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (paymentMethod === "COD") return <span>COD</span>;

  const label = LABELS[paymentStatus] ?? LABELS.UNPAID;
  const paid = paymentStatus === "PAID";

  function toggle() {
    if (!paid && !paymentProofId && !confirm("No screenshot uploaded yet. Mark as paid anyway?")) return;
    setError(null);
    startTransition(async () => {
      const result = await setOrderPaid(orderId, !paid);
      if (!result.ok) return setError(result.error);
      router.refresh();
    });
  }

  return (
    <div className="flex min-w-[140px] flex-col gap-1.5">
      <span>Bank Transfer</span>
      <span className={`w-fit border px-2 py-0.5 text-[10px] uppercase tracking-widest ${label.className}`}>
        {label.text}
      </span>
      {paymentProofId && (
        <a
          href={`/api/admin/uploads/${paymentProofId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs uppercase tracking-widest text-primary hover:underline"
        >
          View proof ↗
        </a>
      )}
      <button
        onClick={toggle}
        disabled={isPending}
        className="w-fit text-xs uppercase tracking-widest text-foreground/80 hover:text-primary hover:underline disabled:opacity-50"
      >
        {isPending ? "Saving…" : paid ? "Mark unpaid" : "Mark paid"}
      </button>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
