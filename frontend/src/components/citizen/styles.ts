import { focusRing, inputClass } from "@/components/auth/styles";
import { cn } from "@/lib/utils";

export const cardClass = "rounded-3xl bg-white p-5";
export const darkCardClass = "rounded-3xl bg-neutral-800 p-5 text-white";
export const glassCardClass = "rounded-3xl border border-white/80 bg-white/30 p-5";
export const pillClass = cn(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium disabled:opacity-60",
  focusRing
);
export const darkPillClass = cn(pillClass, "bg-neutral-800 text-white hover:bg-black");
export const outlinePillClass = cn(pillClass, "border border-neutral-400 bg-white hover:border-black");
export const roundButtonClass = cn(
  "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white hover:bg-neutral-200",
  focusRing
);
export const menuItemClass = cn(
  "flex min-h-10 w-full items-center justify-between gap-6 whitespace-nowrap rounded-lg px-3 text-left text-sm hover:bg-white/15",
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
);
export const fieldClass = cn(
  inputClass,
  "rounded-2xl border-neutral-400 focus:border-black focus:ring-black/20"
);
