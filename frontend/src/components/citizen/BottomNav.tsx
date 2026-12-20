import { focusRing } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import type { NavItem } from "./navigation";

interface BottomNavProps<V extends string> {
  label: string;
  items: NavItem<V>[];
  view: V;
  onNavigate: (view: V) => void;
}

/** Menu du bas, sur téléphone et tablette. */
const BottomNav = <V extends string>({ label, items, view, onNavigate }: BottomNavProps<V>) => (
  <nav aria-label={label} className="fixed inset-x-3 bottom-3 z-30 flex gap-1 rounded-3xl bg-white p-1.5 shadow-xl shadow-black/25 lg:hidden">
    {items.map(({ id, shortLabel, icon: Icon }) => (
      <button
        key={id}
        type="button"
        aria-current={view === id ? "page" : undefined}
        onClick={() => onNavigate(id)}
        className={cn(
          "flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium",
          view === id && "bg-neutral-800 text-white",
          focusRing
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
        {shortLabel}
      </button>
    ))}
  </nav>
);

export default BottomNav;
