"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct } from "@/app/admin/products/actions";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleDelete() {
    if (!confirm(`Delete "${productName}"? This cannot be undone.`)) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteProduct(productId);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.refresh();
      } catch {
        setError("Could not delete. Check your connection and try again.");
      }
    });
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="text-xs uppercase tracking-widest text-destructive hover:underline disabled:opacity-50"
      >
        {isPending ? "Deleting…" : "Delete"}
      </button>
      {error && <span className="mt-1 max-w-48 text-right text-xs text-destructive">{error}</span>}
    </span>
  );
}
