import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, FileText, LayoutDashboard, LogOut, MapPin, Search, Shield, User } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing } from "@/components/auth/styles";
import Backdrop from "@/components/citizen/Backdrop";
import BottomNav from "@/components/citizen/BottomNav";
import Dropdown from "@/components/citizen/Dropdown";
import MessagesMenu from "@/components/citizen/MessagesMenu";
import Sidebar, { sidebarItemClass } from "@/components/citizen/Sidebar";
import type { NavItem } from "@/components/citizen/navigation";
import {
  getInitials,
  getModel,
  getStatus,
  getVehicle,
  statuses,
  toSignalement,
  type ReportStatus,
} from "@/components/citizen/reports";
import { cardClass, darkPillClass, fieldClass, menuItemClass, pillClass, roundButtonClass } from "@/components/citizen/styles";
import GoogleMapRenderer from "@/components/map/GoogleMapRenderer";
import PoliceHome from "@/components/police/PoliceHome";
import type { PoliceAccount } from "@/components/admin/accounts";
import PoliceProfile from "@/components/police/PoliceProfile";
import PoliceReports from "@/components/police/PoliceReports";
import type { PoliceAgent } from "@/components/police/TeamCard";
import { loadReadIds, readOfficer, saveReadIds, toNotifications, type Officer } from "@/components/police/officer";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";
import api from "@/utils/api";
import { addReportNote, getTheftReports, updateReportStatus } from "@/utils/reports";

type View = "home" | "reports" | "map" | "profile";

const navItems: NavItem<View>[] = [
  { id: "home", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { id: "reports", label: "Dossiers", shortLabel: "Dossiers", icon: FileText },
  { id: "map", label: "Carte", shortLabel: "Carte", icon: MapPin },
];

const OfficerAvatar = ({ officer, className }: { officer: Officer; className: string }) =>
  officer.photoURL ? (
    <img src={officer.photoURL} alt="" className={cn("rounded-full object-cover", className)} />
  ) : (
    <span aria-hidden="true" className={cn("flex items-center justify-center rounded-full text-sm font-semibold", className)}>
      {getInitials(officer.displayName)}
    </span>
  );

const PoliceInterface = ({ readOnly = false }: { readOnly?: boolean }) => {
  const [view, setView] = useState<View>("home");
  const [filter, setFilter] = useState<ReportStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReturnType<typeof toSignalement> | null>(null);
  const [reports, setReports] = useState<TheftReport[] | null>(null);
  const [agents, setAgents] = useState<PoliceAgent[] | null>([]);
  const [hasError, setHasError] = useState(false);
  const [officer, setOfficer] = useState<Officer>(readOfficer);
  const [readIds, setReadIds] = useState(loadReadIds);
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("token");

  const refresh = useCallback(async () => {
    try {
      setReports(await getTheftReports());
      setHasError(false);
    } catch {
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    refresh();
    // Nouveaux signalements : vérifier chaque minute quand la page est visible
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), 60_000);
    api
      .get<Officer>("/auth/me")
      .then(({ data }) => setOfficer((local) => ({ ...data, displayName: data.displayName || local.displayName })))
      .catch(() => {}); // le nom et le grade gardés à la connexion suffisent
    // La liste des agents est réservée aux policiers ; l'administrateur lit celle des comptes
    const agentsRequest = readOnly
      ? api
          .get<PoliceAccount[]>("/auth/police-accounts")
          .then(({ data }) => data.filter((account) => account.status === "approved"))
      : api.get<PoliceAgent[]>("/auth/police-agents").then(({ data }) => data);
    agentsRequest.then(setAgents).catch(() => setAgents(null));
    return () => clearInterval(timer);
  }, [isLoggedIn, readOnly, refresh]);

  const all = useMemo(() => reports ?? [], [reports]);
  const counts = useMemo(() => {
    const result: Record<ReportStatus, number> = { pending: 0, en_cours: 0, retrouve: 0, clos: 0 };
    all.forEach((report) => result[getStatus(report.status).id]++);
    return result;
  }, [all]);
  const notifications = useMemo(() => toNotifications(all, readIds), [all, readIds]);
  // Mémorisé : la carte recrée ses repères à chaque nouveau tableau
  const signalements = useMemo(() => all.map(toSignalement), [all]);

  if (!isLoggedIn) return <Navigate to={readOnly ? "/auth/admin/login" : "/auth/police/login"} replace />;

  const go = (next: View, status: ReportStatus | "all" = "all") => {
    setView(next);
    setFilter(status);
    setQuery("");
    setOpenId(null);
    setSelected(null);
    window.scrollTo(0, 0);
  };
  const markAsRead = (ids: string[]) => {
    const next = [...new Set([...readIds, ...ids])];
    setReadIds(next);
    saveReadIds(next);
  };
  const openReport = (report: TheftReport) => {
    markAsRead([report._id]);
    go("reports");
    setOpenId(report._id);
    requestAnimationFrame(() => document.getElementById(`dossier-${report._id}`)?.scrollIntoView({ block: "start" }));
  };
  const showOnMap = (report: TheftReport) => {
    go("map");
    setSelected(toSignalement(report));
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userData");
    navigate("/auth/police/login");
  };

  const search = query.trim().toLowerCase();
  // Le dossier ouvert reste affiché même si son statut vient de changer
  const visible = all.filter(
    (report) =>
      report._id === openId ||
      ((filter === "all" || getStatus(report.status).id === filter) &&
        [
          report.reportId,
          report.brand,
          getModel(report),
          getVehicle(report.vehicleType).label,
          report.licensePlate,
          report.description,
          report.location.address,
          report.userId?.displayName,
        ]
          .join(" ")
          .toLowerCase()
          .includes(search)),
  );

  const title =
    view === "home"
      ? `Bonjour, ${officer.displayName.split(" ")[0]}`
      : view === "profile"
        ? "Mon profil"
        : navItems.find((item) => item.id === view)?.label;

  return (
    <div className="relative min-h-screen bg-neutral-300 font-landing text-neutral-900 antialiased">
      <Backdrop />
      <div className="relative min-h-screen lg:p-6">
        <div className="mx-auto flex max-w-[92rem] lg:min-h-[calc(100vh-3rem)] lg:gap-6 lg:rounded-[2.5rem] lg:border lg:border-white/80 lg:bg-white/20 lg:p-5">
          <Sidebar
            label="Espace police"
            badge="Espace police"
            items={navItems}
            view={view}
            counts={counts}
            onNavigate={go}
            onStatus={(status) => go("reports", status)}
          >
            {readOnly ? (
              <>
                <Link
                  to="/police/admin"
                  state={{ view: "profile" }}
                  className={cn(sidebarItemClass, "mb-1 px-2 py-2 hover:bg-neutral-100")}
                >
                  <OfficerAvatar officer={officer} className="h-10 w-10 shrink-0 bg-neutral-200" />
                  <span className="min-w-0">
                    <span className="block break-words leading-tight">{officer.displayName}</span>
                    <span className="block text-xs font-normal">Mon profil</span>
                  </span>
                </Link>
                <Link to="/police/admin" className={cn(sidebarItemClass, "bg-neutral-200 hover:bg-neutral-300")}>
                  <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Administration
                </Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-current={view === "profile" ? "page" : undefined}
                  onClick={() => go("profile")}
                  className={cn(
                    sidebarItemClass,
                    "mb-1 gap-3 px-2 py-2",
                    view === "profile" ? "bg-neutral-800 text-white" : "hover:bg-neutral-100",
                  )}
                >
                  <OfficerAvatar officer={officer} className="h-10 w-10 shrink-0 bg-neutral-200 text-neutral-900" />
                  <span className="min-w-0">
                    <span className="block break-words leading-tight">{officer.displayName}</span>
                    <span className="block text-xs font-normal">Mon profil</span>
                  </span>
                </button>
                <button type="button" onClick={handleLogout} className={cn(sidebarItemClass, "hover:bg-neutral-100")}>
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                  Déconnexion
                </button>
              </>
            )}
          </Sidebar>

          <div className="min-w-0 flex-1 px-4 pb-28 pt-4 lg:px-0 lg:pb-0 lg:pt-2">
            <header className="relative z-30 mb-6 flex flex-wrap items-center gap-x-3 gap-y-5">
              <Link
                to="/"
                className={cn(
                  "mr-auto flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight lg:hidden",
                  focusRing,
                )}
              >
                <Shield className="h-7 w-7 fill-current max-[359px]:hidden" aria-hidden="true" />
                TrackAlert
                <span className="rounded-lg bg-neutral-900 px-2 py-1 text-xs font-semibold tracking-normal text-white">
                  Police
                </span>
              </Link>
              <div className="order-last w-full lg:order-none lg:mr-auto lg:w-auto">
                <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                {view === "home" && (
                  <p className="mt-1 flex items-center gap-2 text-sm">
                    <Shield className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                    {[readOnly ? "Espace police, lecture seule" : "Espace police", officer.unite, officer.commissariat]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => go("reports", "pending")}
                className={cn(darkPillClass, "hidden lg:inline-flex")}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                {counts.pending} à traiter
              </button>
              <button
                type="button"
                aria-label="Rechercher un dossier"
                onClick={() => go("reports")}
                className={cn(roundButtonClass, "hidden lg:flex")}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>
              <MessagesMenu
                notifications={notifications}
                onOpen={(notification) => {
                  const report = all.find((r) => r._id === notification.relatedToId);
                  if (report) openReport(report);
                }}
                onReadAll={() => markAsRead(notifications.map((n) => n.id))}
                className="-right-14 lg:right-0"
              />
              {readOnly ? (
                <Link
                  to="/police/admin"
                  aria-label="Retour à l'administration"
                  title="Retour à l'administration"
                  className={roundButtonClass}
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </Link>
              ) : (
                <Dropdown
                  label="Mon compte"
                  trigger={<OfficerAvatar officer={officer} className="h-full w-full" />}
                  triggerClassName={roundButtonClass}
                  className="w-60"
                >
                  <div className="px-3 pb-3 pt-2">
                    <p className="break-words text-sm font-medium">{officer.displayName}</p>
                    <p className="text-xs text-neutral-300">{officer.grade}</p>
                  </div>
                  <button type="button" onClick={() => go("profile")} className={menuItemClass}>
                    Mon profil <User className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={handleLogout} className={menuItemClass}>
                    Déconnexion <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Dropdown>
              )}
            </header>

            <main>
              {hasError && (
                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-2">
                  <FormMessage type="error" className="mb-0 flex-1 p-2">
                    Les dossiers n'ont pas pu être chargés. Vérifiez votre connexion internet.
                  </FormMessage>
                  <button type="button" onClick={refresh} className={darkPillClass}>
                    Réessayer
                  </button>
                </div>
              )}

              {view === "profile" ? (
                <PoliceProfile
                  officer={officer}
                  reports={all}
                  onSavePhoto={async (photoURL) => {
                    const { data } = await api.put<Officer>("/auth/profile", { displayName: officer.displayName, photoURL });
                    setOfficer((previous) => ({ ...previous, photoURL: data.photoURL }));
                  }}
                  onLogout={handleLogout}
                />
              ) : !reports ? (
                !hasError && (
                  <p role="status" className={cn(cardClass, "text-sm")}>
                    Chargement des dossiers...
                  </p>
                )
              ) : view === "home" ? (
                <PoliceHome
                  reports={reports}
                  agents={agents}
                  counts={counts}
                  onStatus={(status) => go("reports", status)}
                  onOpen={openReport}
                  onShowMap={showOnMap}
                  readOnly={readOnly}
                />
              ) : view === "reports" ? (
                <>
                  <div className="relative mb-3 w-full lg:max-w-sm">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Rechercher un dossier"
                      placeholder="Plaque, marque, numéro"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setOpenId(null);
                      }}
                      className={cn(fieldClass, "rounded-full pl-11")}
                    />
                  </div>
                  <div role="group" aria-label="Filtrer par statut" className="mb-5 flex flex-wrap gap-2">
                    {[{ id: "all" as const, label: "Tous" }, ...statuses].map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={filter === id}
                        onClick={() => {
                          setFilter(id);
                          setOpenId(null);
                        }}
                        className={cn(
                          pillClass,
                          "px-4",
                          filter === id ? "bg-neutral-800 text-white" : "bg-white hover:bg-neutral-200",
                        )}
                      >
                        {label} <span>{id === "all" ? all.length : counts[id]}</span>
                      </button>
                    ))}
                  </div>
                  <PoliceReports
                    reports={visible}
                    openId={openId}
                    onToggle={setOpenId}
                    onShowMap={showOnMap}
                    readOnly={readOnly}
                    onTake={async (report) => {
                      // Le serveur confie toujours le dossier à l'agent connecté et le passe « en cours »
                      await api.patch(`/reports/${report._id}/assign`);
                      await refresh();
                    }}
                    onStatus={async (report, status) => {
                      await updateReportStatus(report._id, status);
                      await refresh();
                    }}
                    onNote={async (report, note) => {
                      await addReportNote(report._id, note);
                      await refresh();
                    }}
                  />
                </>
              ) : (
                <div className="isolate h-[calc(100vh-17rem)] min-h-[26rem] rounded-3xl bg-white p-2 lg:h-[calc(100vh-11rem)]">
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

      <BottomNav label="Espace police" items={navItems} view={view} onNavigate={go} />
    </div>
  );
};

export default PoliceInterface;
