import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import { LogOut, Phone, Plus, Search, Shield, User } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import ChatbotWidget from "@/components/ChatbotWidget";
import ReportForm from "@/components/ReportForm";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing } from "@/components/auth/styles";
import Backdrop from "@/components/citizen/Backdrop";
import BottomNav from "@/components/citizen/BottomNav";
import Dropdown from "@/components/citizen/Dropdown";
import MessagesMenu from "@/components/citizen/MessagesMenu";
import HomeView from "@/components/citizen/HomeView";
import ReportsView, { type StatusFilter } from "@/components/citizen/ReportsView";
import Sidebar, { sidebarItemClass } from "@/components/citizen/Sidebar";
import { navItems, type View } from "@/components/citizen/navigation";
import { getStatus, toSignalement, type ReportStatus } from "@/components/citizen/reports";
import { darkPillClass, menuItemClass, roundButtonClass } from "@/components/citizen/styles";
import GoogleMapRenderer from "@/components/map/GoogleMapRenderer";
import { useUser } from "@/hooks/useUser";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import useAppStore from "@/store/useAppStore";
import type { Notification, TheftReport } from "@/types";
import { logout } from "@/utils/auth";

const CitizenInterface = () => {
  // La page Profil peut demander une vue, un filtre ou un dossier précis
  const { state } = useLocation();
  const [view, setView] = useState<View>(state?.view ?? "home");
  const [filter, setFilter] = useState<StatusFilter>(state?.filter ?? "all");
  const [openId, setOpenId] = useState<string | null>(state?.openId ?? null);
  const [selected, setSelected] = useState<ReturnType<typeof toSignalement> | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { user, loading } = useUser();
  const { theftReports, fetchTheftReports, notifications, fetchNotifications, markAsRead, error } = useAppStore();
  const userId = user?._id;

  const refresh = useCallback(
    () => Promise.all([fetchTheftReports(), fetchNotifications()]),
    [fetchTheftReports, fetchNotifications]
  );

  // Attendre l'utilisateur : son token vient alors d'être renouvelé
  useEffect(() => {
    if (userId) refresh().finally(() => setLoaded(true));
  }, [userId, refresh]);

  // Mémorisé : la carte recrée ses repères à chaque nouveau tableau
  const signalements = useMemo(() => theftReports.map(toSignalement), [theftReports]);

  const counts = useMemo(() => {
    const result: Record<ReportStatus, number> = { pending: 0, en_cours: 0, retrouve: 0, clos: 0 };
    theftReports.forEach((report) => result[getStatus(report.status).id]++);
    return result;
  }, [theftReports]);

  if (!loading && !user) return <Navigate to="/auth/citizen/login" replace />;

  const go = (next: View) => {
    setView(next);
    setFilter("all");
    setOpenId(null);
    setSelected(null);
    window.scrollTo(0, 0);
  };
  const showStatus = (status: ReportStatus) => {
    go("reports");
    setFilter(status);
  };
  const openReport = (report: TheftReport) => {
    go("reports");
    setOpenId(report._id);
    notifications.filter((n) => !n.read && n.relatedToId === report._id).forEach((n) => markAsRead(n.id));
  };
  const showOnMap = (report: TheftReport) => {
    go("map");
    setSelected(toSignalement(report));
  };
  const openNotification = (notification: Notification) => {
    if (!notification.read) markAsRead(notification.id);
    const report = theftReports.find((r) => r._id === notification.relatedToId);
    if (report) openReport(report);
  };
  const handleLogout = async () => {
    await signOut(auth);
    logout();
  };

  const name = user?.displayName?.trim() ?? "";
  const title = view === "home" ? `Bonjour${name ? `, ${name.split(" ")[0]}` : ""}` : navItems.find((item) => item.id === view)?.label;

  return (
    <div className="relative min-h-screen bg-neutral-300 font-landing text-neutral-900 antialiased">
      <Backdrop />
      <div className="relative min-h-screen lg:p-6">
        <div className="mx-auto flex max-w-[92rem] lg:min-h-[calc(100vh-3rem)] lg:gap-6 lg:rounded-[2.5rem] lg:border lg:border-white/80 lg:bg-white/20 lg:p-5">
          <Sidebar label="Espace citoyen" items={navItems} view={view} counts={counts} onNavigate={go} onStatus={showStatus}>
            <Link to="/profile" className={cn(sidebarItemClass, "hover:bg-neutral-100")}>
              <User className="h-5 w-5" aria-hidden="true" />
              Mon profil
            </Link>
            <button type="button" onClick={handleLogout} className={cn(sidebarItemClass, "hover:bg-neutral-100")}>
              <LogOut className="h-5 w-5" aria-hidden="true" />
              Déconnexion
            </button>
          </Sidebar>

          <div className="min-w-0 flex-1 px-4 pb-44 pt-4 lg:px-0 lg:pb-20 lg:pt-2">
            <header className="relative z-30 mb-6 flex flex-wrap items-center gap-x-3 gap-y-5">
              <Link to="/" className={cn("mr-auto flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight lg:hidden", focusRing)}>
                <Shield className="h-7 w-7 fill-current" aria-hidden="true" />
                TrackAlert
              </Link>
              <div className="order-last w-full lg:order-none lg:mr-auto lg:w-auto">
                <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                {view === "home" && (
                  <a href="tel:117" className={cn("mt-1 inline-flex min-h-8 items-center gap-2 rounded-md text-sm hover:underline", focusRing)}>
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>
                      En danger ou vol en cours&nbsp;? Appelez le <strong>117</strong>
                    </span>
                  </a>
                )}
              </div>

              {view !== "report" && (
                <button type="button" onClick={() => go("report")} className={cn(darkPillClass, "hidden lg:inline-flex")}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Signaler un vol
                </button>
              )}
              <button type="button" aria-label="Rechercher un dossier" onClick={() => go("reports")} className={cn(roundButtonClass, "hidden lg:flex")}>
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>
              <MessagesMenu notifications={notifications} onOpen={openNotification} className="-right-14 lg:right-0" />
              <Dropdown
                label="Mon compte"
                trigger={
                  user?.photoURL ? (
                    <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <User className="h-5 w-5" aria-hidden="true" />
                  )
                }
                triggerClassName={roundButtonClass}
                className="w-60"
              >
                <div className="px-3 pb-3 pt-2">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="truncate text-xs text-neutral-300">{user?.email}</p>
                </div>
                <Link to="/profile" className={menuItemClass}>
                  Mon profil <User className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button type="button" onClick={handleLogout} className={menuItemClass}>
                  Déconnexion <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dropdown>
            </header>

            <main>
              {loaded && error && (
                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-2">
                  <FormMessage type="error" className="mb-0 flex-1 p-2">
                    Vos données n'ont pas pu être chargées. Vérifiez votre connexion internet.
                  </FormMessage>
                  <button type="button" onClick={refresh} className={darkPillClass}>
                    Réessayer
                  </button>
                </div>
              )}

              {view === "report" ? (
                <ReportForm onCreated={refresh} onFollow={() => go("reports")} />
              ) : error && loaded && theftReports.length === 0 ? null : !loaded || !userId ? (
                <p role="status" className="rounded-3xl bg-white p-5 text-sm">
                  Chargement de vos dossiers...
                </p>
              ) : view === "home" ? (
                <HomeView
                  userId={userId}
                  reports={theftReports}
                  notifications={notifications}
                  counts={counts}
                  onReport={() => go("report")}
                  onAllReports={() => go("reports")}
                  onStatus={showStatus}
                  onOpen={openReport}
                  onShowMap={showOnMap}
                  onNotification={openNotification}
                />
              ) : view === "reports" ? (
                <ReportsView
                  reports={theftReports}
                  filter={filter}
                  onFilter={setFilter}
                  openId={openId}
                  onToggle={setOpenId}
                  onShowMap={showOnMap}
                  onReport={() => go("report")}
                />
              ) : (
                <div className="isolate h-[calc(100vh-17rem)] min-h-[26rem] rounded-3xl bg-white p-2 lg:h-[calc(100vh-13rem)]">
                  <GoogleMapRenderer
                    signalements={signalements}
                    selectedSignalement={selected}
                    onSignalementSelect={setSelected}
                  />
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      <BottomNav label="Espace citoyen" items={navItems} view={view} onNavigate={go} />

      <ChatbotWidget />
    </div>
  );
};

export default CitizenInterface;
