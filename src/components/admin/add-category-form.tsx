"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImagePicker } from "@/components/admin/image-picker";
import { createCategory } from "@/app/admin/categories/actions";

export function AddCategoryForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await createCategory(formData);
        if (!result.ok) return setError(result.error);
        setName("");
        formRef.current?.reset();
        setPickerKey((k) => k + 1); // remount ImagePicker to clear its preview
        router.refresh();
      } catch {
        setError("Could not add the category. Check your connection and try again.");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="max-w-md space-y-3 border border-border p-4">
      <div>
        <Input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className="rounded-none"
          required
        />
      </div>
      <ImagePicker key={pickerKey} name="image" />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button
        type="submit"
        disabled={isPending}
        className="rounded-none px-4 text-xs uppercase tracking-widest"
      >
        {isPending ? "Adding…" : "+ Add Category"}
      </Button>
    </form>
  );
}
