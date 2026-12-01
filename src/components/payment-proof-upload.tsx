"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PaymentProofUpload({
  orderNumber,
  email,
  hasProof,
}: {
  orderNumber: string;
  email: string;
  hasProof: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function choose(f: File | undefined) {
    setError(null);
    setDone(false);
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return setError("Image must be under 4MB.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function upload() {
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("email", email);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/payment-proof`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error ?? "Upload failed. Please try again.");
      setDone(true);
      setFile(null);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => choose(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center gap-2 border border-dashed border-gold bg-white px-4 py-6 text-center text-sm hover:bg-muted"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Selected payment screenshot" className="max-h-48 object-contain" />
        ) : (
          <Upload className="h-6 w-6 text-gold" />
        )}
        <span>{file ? file.name : hasProof ? "Choose a new screenshot" : "Choose payment screenshot"}</span>
        <span className="text-xs text-muted-foreground">JPG, PNG or WEBP, up to 4MB</span>
      </button>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {done && <p className="text-sm text-green-700">Screenshot uploaded. We&apos;ll verify your payment shortly.</p>}
      <Button
        type="button"
        onClick={upload}
        disabled={!file || uploading}
        className="w-full uppercase tracking-widest sm:w-auto sm:px-8"
      >
        {uploading ? "Uploading…" : "Upload Screenshot"}
      </Button>
    </div>
  );
}
