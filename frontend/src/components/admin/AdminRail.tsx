import { LogOut, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { focusRing } from "@/components/auth/styles";
import type { NavItem } from "@/components/citizen/navigation";
import { cn } from "@/lib/utils";
import AdminAvatar from "./AdminAvatar";
import type { AdminUser, AdminView } from "./accounts";

interface AdminRailProps {
  items: NavItem<AdminView>[];
  view: AdminView;
  admin: AdminUser;
  onNavigate: (view: AdminView) => void;
  onLogout: () => void;
}

const itemClass = cn("flex h-12 w-12 items-center justify-center rounded-full", focusRing);

/** Menu étroit, en icônes, sur ordinateur. */
const AdminRail = ({ items, view, admin, onNavigate, onLogout }: AdminRailProps) => (
  <aside className="sticky top-8 hidden h-[calc(100vh-4rem)] w-16 shrink-0 flex-col items-center lg:flex">
    <Link to="/" aria-label="TrackAlert, accueil" className={cn("flex h-16 w-16 items-center justify-center rounded-full", focusRing)}>
      <Shield className="h-11 w-11 fill-current" aria-hidden="true" />
    </Link>
    <div className="mt-8 flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto rounded-[2rem] bg-white p-2">
      <nav aria-label="Administration" className="space-y-1">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            title={label}
            aria-current={view === id ? "page" : undefined}
            onClick={() => onNavigate(id)}
            className={cn(itemClass, view === id ? "bg-neutral-900 text-white" : "hover:bg-neutral-200")}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </button>
        ))}
      </nav>
      <button type="button" aria-label="Déconnexion" title="Déconnexion" onClick={onLogout} className={cn(itemClass, "mt-auto shrink-0 hover:bg-neutral-200")}>
        <LogOut className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Mon profil"
        title="Mon profil"
        aria-current={view === "profile" ? "page" : undefined}
        onClick={() => onNavigate("profile")}
        className={cn(itemClass, "mt-2 shrink-0", view === "profile" && "ring-2 ring-inset ring-neutral-900")}
      >
        <AdminAvatar name={admin.displayName} photoURL={admin.photoURL} className="h-10 w-10 bg-neutral-900 text-sm text-white" />
      </button>
    </div>
  </aside>
);

export default AdminRail;
