import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import { Clock, LayoutDashboard, LogOut, RefreshCw, Search, Shield, User, UserCheck, Users, UserX } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import AccountCard from "@/components/admin/AccountCard";
import AdminAvatar from "@/components/admin/AdminAvatar";
import AdminHome from "@/components/admin/AdminHome";
import AdminProfile from "@/components/admin/AdminProfile";
import AdminRail from "@/components/admin/AdminRail";
import { getName, toNotifications, type AccountStatus, type AdminView, type PoliceAccount } from "@/components/admin/accounts";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing } from "@/components/auth/styles";
import BottomNav from "@/components/citizen/BottomNav";
import Dropdown from "@/components/citizen/Dropdown";
import MessagesMenu from "@/components/citizen/MessagesMenu";
import type { NavItem } from "@/components/citizen/navigation";
import { darkPillClass, menuItemClass, pillClass, roundButtonClass } from "@/components/citizen/styles";
import { loadReadIds, saveReadIds } from "@/components/police/officer";
import { useUser } from "@/hooks/useUser";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store";
import api from "@/utils/api";

const navItems: NavItem<AdminView>[] = [
  { id: "home", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { id: "all", label: "Tous les comptes", shortLabel: "Comptes", icon: Users },
  { id: "pending", label: "En attente", shortLabel: "À valider", icon: Clock },
  { id: "approved", label: "Approuvés", shortLabel: "Approuvés", icon: UserCheck },
  { id: "rejected", label: "Rejetés", shortLabel: "Rejetés", icon: UserX },
];

const emptyMessages: Record<Exclude<AdminView, "home" | "profile">, string> = {
  all: "Aucun policier n'a encore demandé d'accès.",
  pending: "Aucune demande en attente.",
  approved: "Aucun compte approuvé.",
  rejected: "Aucune demande rejetée.",
};

const PoliceAdmin = () => {
  const { user, loading, updateProfile } = useUser();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setUser);
  const [view, setView] = useState<AdminView>(location.state?.view ?? "home");
  const [query, setQuery] = useState("");
  const [accounts, setAccounts] = useState<PoliceAccount[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [readIds, setReadIds] = useState(loadReadIds);
  const isLoggedIn = !!user;

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const { data } = await api.get<PoliceAccount[]>("/auth/police-accounts");
      setAccounts(data);
      setHasError(false);
    } catch {
      setHasError(true);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!isLoggedIn) {
      setSession(null); // session expirée : ProtectedRoute renvoie à la connexion
      return;
    }
    refresh();
    // Nouvelles demandes : vérifier chaque minute quand la page est visible
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), 60_000);
    return () => clearInterval(timer);
  }, [loading, isLoggedIn, refresh, setSession]);

  const all = useMemo(() => accounts ?? [], [accounts]);
  // Le serveur trie du plus récent au plus ancien ; à valider : la plus ancienne d'abord
  const pending = useMemo(() => all.filter((account) => account.status === "pending").reverse(), [all]);
  const notifications = useMemo(() => toNotifications([...pending].reverse(), readIds), [pending, readIds]);
  const counts = useMemo(() => {
    const result: Record<AccountStatus, number> = { pending: 0, approved: 0, rejected: 0 };
    all.forEach((account) => result[account.status]++);
    return result;
  }, [all]);

  if (!user) {
    return (
      <p role="status" className="flex min-h-screen items-center justify-center bg-neutral-200 font-landing text-sm">
        Ouverture de l'administration...
      </p>
    );
  }

  const go = (next: AdminView) => {
    setView(next);
    setQuery("");
    setNotice(null);
    window.scrollTo(0, 0);
  };
  const markAsRead = (ids: string[]) => {
    const next = [...new Set([...readIds, ...ids])];
    setReadIds(next);
    saveReadIds(next);
  };
  const openAccount = (account: PoliceAccount) => {
    markAsRead([account._id]);
    go(account.status);
    requestAnimationFrame(() => document.getElementById(`compte-${account._id}`)?.scrollIntoView({ block: "start" }));
  };
  const decide = async (account: PoliceAccount, approved: boolean) => {
    setNotice(null);
    await api.post("/auth/approve", { email: account.email, approved });
    setAccounts((previous) =>
      (previous ?? []).map((item) => (item._id === account._id ? { ...item, status: approved ? "approved" : "rejected" } : item))
    );
    setNotice(
      approved
        ? `Le compte de ${getName(account)} est approuvé. Cet agent peut maintenant se connecter.`
        : `La demande de ${getName(account)} est rejetée.`
    );
    refresh();
  };
  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userData");
    setSession(null);
  };

  const search = query.trim().toLowerCase();
  const listed = view === "pending" ? pending : all;
  const visible = listed.filter(
    (account) =>
      (view === "all" || account.status === view) &&
      [account.matricule, getName(account), account.email, account.grade, account.unite, account.commissariat]
        .join(" ")
        .toLowerCase()
        .includes(search)
  );
  const displayName = user.displayName || "Administrateur";
  const admin = { displayName, email: user.email, photoURL: user.photoURL };
  const title = view === "home" ? `Bonjour, ${displayName.split(" ")[0]}` : view === "profile" ? "Mon profil" : navItems.find((item) => item.id === view)?.label;

  return (
    <div className="min-h-screen bg-neutral-200 font-landing text-neutral-900 antialiased">
      <div className="mx-auto flex max-w-[88rem] gap-8 lg:p-8">
        <AdminRail items={navItems} view={view} admin={admin} onNavigate={go} onLogout={handleLogout} />

        <div className="min-w-0 flex-1 px-4 pb-28 pt-4 lg:p-0">
          <header className="relative z-30 mb-6 flex flex-wrap items-center gap-x-3 gap-y-5 lg:mb-8">
            <Link to="/" className={cn("mr-auto flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight lg:hidden", focusRing)}>
              <Shield className="h-7 w-7 fill-current max-[359px]:hidden" aria-hidden="true" />
              TrackAlert
              <span className="rounded-lg bg-neutral-900 px-2 py-1 text-xs font-semibold tracking-normal text-white">Admin</span>
            </Link>
            <div className="order-last w-full lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">
              <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
              <p className="mt-1 text-sm">Espace administration</p>
            </div>

            <Link to="/police/dashboard/readonly" className={cn(darkPillClass, "order-last w-full lg:order-none lg:h-14 lg:w-auto")}>
              <Shield className="h-4 w-4 fill-current" aria-hidden="true" />
              Interface police
            </Link>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (view === "home" || view === "profile") setView("all");
              }}
              className="relative order-last w-full lg:order-none lg:w-64 xl:w-80"
            >
              <input
                type="search"
                aria-label="Rechercher un policier"
                placeholder="Nom, matricule, commissariat"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-14 w-full rounded-full bg-white pl-5 pr-16 text-base placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
              <button
                type="submit"
                aria-label="Rechercher"
                className={cn("absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-white hover:bg-neutral-700", focusRing)}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
            <button
              type="button"
              aria-label="Actualiser"
              title="Actualiser"
              disabled={isRefreshing}
              onClick={refresh}
              className={cn(roundButtonClass, "hidden lg:flex lg:h-14 lg:w-14")}
            >
              <RefreshCw className={cn("h-5 w-5", isRefreshing && "motion-safe:animate-spin")} aria-hidden="true" />
            </button>
            <MessagesMenu
              notifications={notifications}
              onOpen={(notification) => {
                const account = all.find((item) => item._id === notification.relatedToId);
                if (account) openAccount(account);
              }}
              onReadAll={() => markAsRead(notifications.map((n) => n.id))}
              triggerClassName="lg:h-14 lg:w-14"
              className="-right-14 lg:right-0"
            />
            <div className="lg:hidden">
              <Dropdown
                label="Mon compte"
                trigger={<AdminAvatar name={displayName} photoURL={user.photoURL} className="h-full w-full text-sm" />}
                triggerClassName={roundButtonClass}
                className="w-60"
              >
                <div className="px-3 pb-3 pt-2">
                  <p className="break-words text-sm font-medium">{displayName}</p>
                  <p className="break-words text-xs text-neutral-300">{user.email}</p>
                </div>
                <button type="button" onClick={() => go("profile")} className={menuItemClass}>
                  Mon profil <User className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={handleLogout} className={menuItemClass}>
                  Déconnexion <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dropdown>
            </div>
          </header>

          <main>
            {hasError && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-2">
                <FormMessage type="error" className="mb-0 flex-1 p-2">
                  Les comptes n'ont pas pu être chargés. Vérifiez votre connexion internet.
                </FormMessage>
                <button type="button" onClick={refresh} className={darkPillClass}>
                  Réessayer
                </button>
              </div>
            )}

            {view === "profile" ? (
              <AdminProfile
                admin={admin}
                counts={accounts && counts}
                onSave={updateProfile}
                onNavigate={go}
                onLogout={handleLogout}
              />
            ) : !accounts ? (
              !hasError && (
                <p role="status" className="rounded-2xl bg-white p-5 text-sm">
                  Chargement des comptes...
                </p>
              )
            ) : view === "home" ? (
              <AdminHome admin={admin} accounts={accounts} pending={pending} counts={counts} onNavigate={go} onOpen={openAccount} />
            ) : (
              <>
                <div role="group" aria-label="Filtrer par statut" className="mb-5 flex flex-wrap gap-2">
                  {navItems.slice(1).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={view === id}
                      onClick={() => {
                        setView(id);
                        setNotice(null);
                      }}
                      className={cn(pillClass, "px-4", view === id ? "bg-neutral-900 text-white" : "bg-white hover:bg-neutral-300")}
                    >
                      {id === "all" ? "Tous" : label} <span>{id === "all" ? all.length : counts[id as AccountStatus]}</span>
                    </button>
                  ))}
                </div>
                {notice && (
                  <FormMessage type="success" className="bg-white">
                    {notice}
                  </FormMessage>
                )}
                {visible.length === 0 ? (
                  <p className="rounded-2xl bg-white p-8 text-center text-sm">
                    {search ? `Aucun compte ne correspond à « ${query.trim()} ».` : emptyMessages[view]}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
                    {visible.map((account) => (
                      <AccountCard key={account._id} account={account} onDecide={decide} />
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <BottomNav
        label="Administration"
        items={navItems.slice(0, 3)}
        view={view === "approved" || view === "rejected" ? "all" : view}
        onNavigate={go}
      />
    </div>
  );
};

export default PoliceAdmin;
