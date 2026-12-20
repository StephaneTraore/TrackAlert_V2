import { useState } from "react";
import { ChevronDown, Download, MapPin, Search } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import { downloadReportPDF } from "@/components/PDFExport";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";
import Details from "./Details";
import { formatDate, getModel, getStatus, getTitle, getVehicle, statuses, type ReportStatus } from "./reports";
import { cardClass, darkPillClass, fieldClass, outlinePillClass, pillClass } from "./styles";

export type StatusFilter = ReportStatus | "all";

interface ReportsViewProps {
  reports: TheftReport[];
  filter: StatusFilter;
  onFilter: (filter: StatusFilter) => void;
  openId: string | null;
  onToggle: (id: string | null) => void;
  onShowMap: (report: TheftReport) => void;
  onReport: () => void;
}

const ReportsView = ({ reports, filter, onFilter, openId, onToggle, onShowMap, onReport }: ReportsViewProps) => {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const visible = reports.filter(
    (report) =>
      (filter === "all" || getStatus(report.status).id === filter) &&
      [getTitle(report), getVehicle(report.vehicleType).label, report.licensePlate, report.reportId, report.location.address]
        .join(" ")
        .toLowerCase()
        .includes(search)
  );

  if (reports.length === 0) {
    return (
      <div className={cn(cardClass, "py-14 text-center")}>
        <h2 className="text-lg font-semibold">Vous n'avez signalé aucun vol</h2>
        <p className="mx-auto mb-6 mt-2 max-w-sm text-sm text-neutral-600">
          Après un signalement, vous suivrez ici l'avancement de votre dossier.
        </p>
        <button type="button" onClick={onReport} className={darkPillClass}>
          Signaler un vol
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher un dossier"
            placeholder="Marque, plaque, numéro"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={cn(fieldClass, "rounded-full pl-11")}
          />
        </div>
        <div role="group" aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
          {[{ id: "all" as const, label: "Tous" }, ...statuses].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => onFilter(id)}
              className={cn(pillClass, "px-4", filter === id ? "bg-neutral-800 text-white" : "bg-white hover:bg-neutral-200")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && (
        <p className={cn(cardClass, "text-sm")}>Aucun dossier ne correspond. Changez le statut ou la recherche.</p>
      )}

      <div className="space-y-3">
        {visible.map((report) => {
          const { icon: Icon, label } = getVehicle(report.vehicleType);
          const status = getStatus(report.status);
          const open = openId === report._id;
          const agent = report.assignedTo;
          return (
            <article key={report._id} className="overflow-hidden rounded-3xl bg-white">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onToggle(open ? null : report._id)}
                className={cn("flex w-full items-center gap-4 rounded-3xl p-4 text-left sm:p-5", focusRing, "focus-visible:-outline-offset-2")}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-neutral-800 text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{getTitle(report)}</span>
                  <span className="block text-sm text-neutral-600">{formatDate(report.createdAt)}</span>
                  <span className="mt-1 flex items-center gap-2 text-sm">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: status.color }} />
                    {status.label}
                  </span>
                </span>
                <span className="hidden text-sm text-neutral-600 sm:block">{report.reportId}</span>
                <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
              </button>

              {open && (
                <div className="border-t border-neutral-200 p-4 sm:p-5">
                  <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
                    <div>
                      <h3 className="mb-3 font-semibold">Engin volé</h3>
                      <Details
                        items={[
                          ["Dossier", report.reportId],
                          ["Type", label],
                          ["Marque", report.brand],
                          ["Modèle", getModel(report)],
                          ["Couleur", report.color],
                          ["Plaque", report.licensePlate],
                          ["Lieu du vol", report.location.address],
                        ]}
                      />
                    </div>
                    <div>
                      <h3 className="mb-3 font-semibold">Agent chargé du dossier</h3>
                      {agent ? (
                        <Details
                          items={[
                            ["Nom", agent.displayName],
                            ["Grade", agent.grade],
                            ["Unité", agent.unite],
                            ["Commissariat", agent.commissariat],
                            ["Téléphone", agent.phone],
                          ]}
                        />
                      ) : (
                        <p className="text-sm text-neutral-600">Aucun agent n'a encore pris ce dossier.</p>
                      )}
                    </div>
                    <div>
                      <h3 className="mb-2 font-semibold">Description</h3>
                      <p className="whitespace-pre-line break-words text-sm leading-relaxed">{report.description}</p>
                    </div>
                    {!!report.notes?.length && (
                      <div>
                        <h3 className="mb-2 font-semibold">Notes de la police</h3>
                        <ul className="space-y-3 text-sm">
                          {report.notes.map((note, i) => (
                            <li key={i}>
                              <span className="block text-neutral-600">{formatDate(note.createdAt)}</span>
                              {note.content}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => downloadReportPDF(report)} className={darkPillClass}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Télécharger le PDF
                    </button>
                    <button type="button" onClick={() => onShowMap(report)} className={outlinePillClass}>
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      Voir sur la carte
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
};

export default ReportsView;
