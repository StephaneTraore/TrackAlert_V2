import { useMemo } from "react";
import { ArrowUpRight, ChevronRight, FolderOpen } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import MonthlyLines from "@/components/citizen/MonthlyLines";
import OverviewCard from "@/components/citizen/OverviewCard";
import ReportCard from "@/components/citizen/ReportCard";
import StatusRings from "@/components/citizen/StatusRings";
import { getStatus, getTitle, type ReportStatus } from "@/components/citizen/reports";
import { darkCardClass, glassCardClass } from "@/components/citizen/styles";
import { downloadReportPDF } from "@/components/PDFExport";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";
import TeamCard, { type PoliceAgent } from "./TeamCard";

interface PoliceHomeProps {
  reports: TheftReport[];
  agents: PoliceAgent[] | null;
  counts: Record<ReportStatus, number>;
  onStatus: (status: ReportStatus | "all") => void;
  onOpen: (report: TheftReport) => void;
  onShowMap: (report: TheftReport) => void;
  readOnly?: boolean;
}

const PoliceHome = ({ reports, agents, counts, onStatus, onOpen, onShowMap, readOnly }: PoliceHomeProps) => {
  const withStatus = (status: ReportStatus) => reports.filter((r) => getStatus(r.status).id === status);
  // Les priorités hautes d'abord ; le serveur trie déjà du plus récent au plus ancien
  const pending = withStatus("pending").sort((a, b) => Number(b.priority === "high") - Number(a.priority === "high"));
  const ongoing = withStatus("en_cours");
  const unassigned = reports.filter((r) => !r.assignedTo && ["pending", "en_cours"].includes(getStatus(r.status).id)).length;

  const monthly = useMemo(
    () => [
      { label: "Signalements", unit: "signalement", items: reports },
      {
        label: "Retrouvés",
        unit: "retrouvé",
        items: reports
          .filter((r) => getStatus(r.status).id === "retrouve")
          .map((r) => ({ createdAt: r.updatedAt ?? r.createdAt })),
      },
    ],
    [reports]
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.15fr_1.1fr_1fr]">
        <OverviewCard
          figures={[
            { value: reports.length, label: reports.length > 1 ? "vols signalés" : "vol signalé" },
            { value: unassigned, label: unassigned > 1 ? "dossiers sans agent" : "dossier sans agent" },
          ]}
          counts={counts}
          onStatus={onStatus}
        />
        <section className={cn(glassCardClass, "flex flex-col")}>
          <h2 className="mb-2 text-lg font-semibold">Activité sur 6 mois</h2>
          <MonthlyLines series={monthly} />
        </section>
        <StatusRings
          title="État des dossiers"
          counts={counts}
          total={reports.length}
          onDownload={reports[0] && (() => downloadReportPDF(reports[0]))}
          className="md:col-span-2 xl:col-span-1"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)]">
        <TeamCard agents={agents} reports={reports} />

        <section>
          <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">À traiter ({pending.length})</h2>
            <button
              type="button"
              onClick={() => onStatus("pending")}
              className={cn("flex min-h-11 items-center gap-1 whitespace-nowrap rounded-md text-sm font-medium hover:underline", focusRing)}
            >
              Tout voir
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {pending.slice(0, 2).map((report, i) => (
              <ReportCard
                key={report._id}
                report={report}
                detail={[report.licensePlate || "Sans plaque", report.priority === "high" && "priorité haute"].filter(Boolean).join(", ")}
                tilted={i === 0}
                corner={{ label: `Ouvrir le dossier ${getTitle(report)}`, icon: ArrowUpRight }}
                onOpen={onOpen}
                onShowMap={onShowMap}
              />
            ))}
            <button
              type="button"
              onClick={() => onStatus("all")}
              className={cn(
                "flex min-h-44 items-center justify-center gap-2 rounded-3xl border border-dashed border-neutral-700 font-medium hover:bg-white/60",
                focusRing
              )}
            >
              <FolderOpen className="h-5 w-5" aria-hidden="true" />
              Tous les dossiers
            </button>
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Enquêtes en cours ({ongoing.length})</h2>
        {ongoing.length === 0 ? (
          <p className={cn(darkCardClass, "text-sm text-neutral-300")}>
            Aucune enquête en cours.{!readOnly && " Ouvrez un dossier à traiter pour le prendre en charge."}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {ongoing.slice(0, 3).map((report) => {
              const lastNote = report.notes?.[report.notes.length - 1]?.content;
              return (
                <button
                  key={report._id}
                  type="button"
                  onClick={() => onOpen(report)}
                  className={cn(darkCardClass, "flex flex-col text-left hover:bg-black", focusRing)}
                >
                  <span className="font-semibold">{getTitle(report)}</span>
                  <span className="mt-1 flex items-center gap-2 text-xs text-neutral-300">
                    <span className={cn("h-2 w-2 rounded-full", report.assignedTo ? "bg-neutral-500" : "bg-white")} />
                    {report.assignedTo?.displayName ?? "Sans agent"}
                  </span>
                  <span className="mt-3 line-clamp-2 text-sm leading-relaxed text-neutral-200">
                    <span className="font-semibold">{lastNote ? "Dernière note : " : "Description : "}</span>
                    {lastNote ?? report.description}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default PoliceHome;
