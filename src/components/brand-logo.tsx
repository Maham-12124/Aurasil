import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

// Text version of the "FELICITY BY FATIMA" crown logo. Swap for
// <Image src="/logo.png" .../> once the client's logo file is available.
export function BrandLogo({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const big = size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl sm:text-3xl";
  const small = size === "lg" ? "text-[11px]" : "text-[8px] sm:text-[9px]";
  return (
    <span className={cn("inline-flex flex-col items-center leading-none", className)} aria-label="Felicity by Fatima">
      <span className={cn("flex w-full items-end justify-between gap-2 font-sans tracking-[0.2em] text-foreground", small)}>
        <span>FELICITY</span>
        <Crown className={cn("text-gold", size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5")} strokeWidth={1.5} />
        <span>BY</span>
      </span>
      <span className={cn("mt-0.5 font-logo tracking-[0.12em]", big)}>
        <span className="text-gold">FAT</span>
        <span className="text-foreground">IMA</span>
      </span>
    </span>
  );
}
