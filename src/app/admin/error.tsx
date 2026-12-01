"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="border border-destructive/40 p-6">
      <h2 className="font-heading text-xl">Something went wrong</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        This admin page could not load. It is usually a temporary database or connection hiccup.
      </p>
      <button
        onClick={() => reset()}
        className="mt-4 bg-primary px-5 py-2 text-xs uppercase tracking-widest text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
