import type { ReactNode } from "react";
import { Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { focusRing } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import type { NavItem } from "./navigation";
import { statuses, type ReportStatus } from "./reports";

interface SidebarProps<V extends string> {
  label: string;
  /** Mention sous le logo, pour distinguer les espaces. */
  badge?: string;
  items: NavItem<V>[];
  view: V;
  counts: Record<ReportStatus, number>;
  onNavigate: (view: V) => void;
  onStatus: (status: ReportStatus) => void;
  /** Bas du menu : compte et déconnexion. */
  children: ReactNode;
}

export const sidebarItemClass = cn(
  "flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-left text-sm font-medium",
  focusRing
);

const Sidebar = <V extends string>({ label, badge, items, view, counts, onNavigate, onStatus, children }: SidebarProps<V>) => (
  <aside className="sticky top-11 hidden h-[calc(100vh-5.5rem)] w-56 shrink-0 flex-col overflow-y-auto rounded-3xl bg-white p-3 lg:flex">
    <Link to="/" className={cn("mx-2 mt-3 flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight", focusRing)}>
      <Shield className="h-7 w-7 fill-current" aria-hidden="true" />
      TrackAlert
    </Link>
    {badge && (
      <p className="mx-2 mt-3 rounded-xl bg-neutral-900 px-3 py-2 text-center text-sm font-semibold text-white">{badge}</p>
    )}

    <nav aria-label={label} className="mt-7 space-y-1">
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={view === id ? "page" : undefined}
          onClick={() => onNavigate(id)}
          className={cn(sidebarItemClass, view === id ? "bg-neutral-800 text-white" : "hover:bg-neutral-100")}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>

    <h2 className="mb-1 mt-7 px-4 text-sm text-neutral-600">Par statut</h2>
    {statuses.map(({ id, label, color }) => (
      <button key={id} type="button" onClick={() => onStatus(id)} className={cn(sidebarItemClass, "min-h-10 hover:bg-neutral-100")}>
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
        {label}
        <span className="ml-auto text-neutral-600">{counts[id]}</span>
      </button>
    ))}

    <div className="mt-auto pt-6">{children}</div>
  </aside>
);

export default Sidebar;
