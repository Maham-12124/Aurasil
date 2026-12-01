"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { saveBankSettings } from "@/app/admin/settings/actions";
import type { ActionResult } from "@/lib/action-result";

function useSaveForm(action: (fd: FormData) => Promise<ActionResult>) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await action(formData);
        if (!result.ok) return setMessage({ ok: false, text: result.error });
        setMessage({ ok: true, text: "Saved." });
        router.refresh();
      } catch {
        setMessage({ ok: false, text: "Could not save. Check your connection and try again." });
      }
    });
  }
  return { onSubmit, isPending, message };
}

function Status({ message }: { message: { ok: boolean; text: string } | null }) {
  if (!message) return null;
  return <p className={message.ok ? "text-sm text-green-700" : "text-sm text-destructive"}>{message.text}</p>;
}

export function BankSettingsForm(props: {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
}) {
  const { onSubmit, isPending, message } = useSaveForm(saveBankSettings);
  const fields: { name: keyof typeof props; label: string }[] = [
    { name: "bankName", label: "Bank name" },
    { name: "accountTitle", label: "Account title" },
    { name: "accountNumber", label: "Account number" },
    { name: "iban", label: "IBAN" },
  ];
  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5 border border-border p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className="space-y-2">
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input id={f.name} name={f.name} defaultValue={props[f.name]} required />
          </div>
        ))}
      </div>
      <Status message={message} />
      <Button type="submit" disabled={isPending} className="px-8 uppercase tracking-widest">
        {isPending ? "Saving…" : "Save Bank Details"}
      </Button>
    </form>
  );
}
