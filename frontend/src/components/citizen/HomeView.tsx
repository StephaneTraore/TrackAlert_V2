import { Bell, ChevronRight, Plus } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import { downloadReportPDF } from "@/components/PDFExport";
import { cn } from "@/lib/utils";
import type { Notification, TheftReport } from "@/types";
import ActivityChart from "./ActivityChart";
import Checklist from "./Checklist";
import OverviewCard from "./OverviewCard";
import ReportCard from "./ReportCard";
import StatusRings from "./StatusRings";
import { formatDate, getMessage, getStatus, getTitle, type ReportStatus } from "./reports";
import { darkCardClass } from "./styles";

interface HomeViewProps {
  userId: string;
  reports: TheftReport[];
  notifications: Notification[];
  counts: Record<ReportStatus, number>;
  onReport: () => void;
  onAllReports: () => void;
  onStatus: (status: ReportStatus) => void;
  onOpen: (report: TheftReport) => void;
  onShowMap: (report: TheftReport) => void;
  onNotification: (notification: Notification) => void;
}

const HomeView = ({
  userId,
  reports,
  notifications,
  counts,
  onReport,
  onAllReports,
  onStatus,
  onOpen,
  onShowMap,
  onNotification,
}: HomeViewProps) => {
  const activeReports = reports.filter((r) => ["pending", "en_cours"].includes(getStatus(r.status).id));
  const unread = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.15fr_1.1fr_1fr]">
        <OverviewCard
          figures={[
            { value: reports.length, label: reports.length > 1 ? "vols signalés" : "vol signalé" },
            { value: unread.length, label: unread.length > 1 ? "messages non lus" : "message non lu" },
          ]}
          counts={counts}
          onStatus={onStatus}
        />

        <ActivityChart reports={reports} notifications={notifications} />
        <StatusRings
          title="État de mes dossiers"
          counts={counts}
          total={reports.length}
          onDownload={reports[0] && (() => downloadReportPDF(reports[0]))}
          className="md:col-span-2 xl:col-span-1"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_2.1fr]">
        <Checklist key={userId} userId={userId} hasReport={reports.length > 0} />

        <section>
          <div className="mb-3 flex min-h-11 items-center justify-between">
            <h2 className="text-lg font-semibold">Recherches en cours ({activeReports.length})</h2>
            <button
              type="button"
              onClick={onAllReports}
              className={cn("flex min-h-11 items-center gap-1 rounded-md text-sm font-medium hover:underline", focusRing)}
            >
              Tout voir
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {activeReports.slice(0, 2).map((report, i) => (
              <ReportCard
                key={report._id}
                report={report}
                detail={getStatus(report.status).label}
                tilted={i === 0}
                corner={
                  unread.some((n) => n.relatedToId === report._id)
                    ? { label: `Nouveau message : voir le dossier ${getTitle(report)}`, icon: Bell }
                    : undefined
                }
                onOpen={onOpen}
                onShowMap={onShowMap}
              />
            ))}
            <button
              type="button"
              onClick={onReport}
              className={cn(
                "flex min-h-44 items-center justify-center gap-2 rounded-3xl border border-dashed border-neutral-700 font-medium hover:bg-white/60",
                focusRing
              )}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Signaler un vol
            </button>
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Derniers messages</h2>
        {notifications.length === 0 ? (
          <p className={cn(darkCardClass, "text-sm text-neutral-300")}>
            Aucun message. Vous serez prévenu ici dès que la police fera avancer un dossier.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {notifications.slice(0, 3).map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => onNotification(notification)}
                className={cn(darkCardClass, "flex flex-col text-left hover:bg-black", focusRing)}
              >
                <span className="font-semibold">{notification.title}</span>
                <span className="mt-1 flex items-center gap-2 text-xs text-neutral-300">
                  <span className={cn("h-2 w-2 rounded-full", notification.read ? "bg-neutral-500" : "bg-white")} />
                  {notification.read ? "Lu" : "Non lu"}, {formatDate(notification.createdAt)}
                </span>
                <span className="mt-3 text-sm leading-relaxed text-neutral-200">{getMessage(notification)}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomeView;
