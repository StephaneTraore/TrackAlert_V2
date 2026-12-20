import { cn } from "@/lib/utils";

export const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
export const focusRingLight =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
export const inputClass =
  "h-12 w-full rounded-xl border border-ink/45 bg-white px-4 text-base placeholder:text-ink/60 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/25 disabled:opacity-60";

// Petit libellé affiché dans le champ (pages administration)
export const insideLabelClass = "pointer-events-none absolute left-4 top-2.5 z-10 text-xs text-ink/70";
export const insideInputClass = cn(inputClass, "h-16 border-ink/30 pb-1 pt-6");
export const adminButtonClass = `h-14 w-full rounded-xl bg-black text-base font-semibold text-white hover:bg-neutral-700 disabled:opacity-60 ${focusRing}`;

// Variante noir et blanc des pages police
export const policeInputClass = cn(
  inputClass,
  "rounded-full border-black/50 px-5 focus:border-black focus:ring-black/25"
);
export const policeButtonClass = `h-14 w-full rounded-full bg-black text-base font-semibold text-white shadow-lg shadow-black/25 hover:bg-neutral-700 disabled:opacity-60 ${focusRing}`;
