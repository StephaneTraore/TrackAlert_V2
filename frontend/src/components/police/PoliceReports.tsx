import { useState } from "react";
import { ChevronDown, Download, Mail, MapPin, Phone, UserPlus } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing } from "@/components/auth/styles";
import Details from "@/components/citizen/Details";
import { formatDate, getModel, getStatus, getTitle, getVehicle, statuses, type ReportStatus } from "@/components/citizen/reports";
import { cardClass, darkPillClass, fieldClass, outlinePillClass, pillClass } from "@/components/citizen/styles";
import { downloadReportPDF } from "@/components/PDFExport";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";

export interface ReportActions {
  onTake: (report: TheftReport) => Promise<void>;
  onStatus: (report: TheftReport, status: ReportStatus) => Promise<void>;
  onNote: (report: TheftReport, note: string) => Promise<void>;
  onShowMap: (report: TheftReport) => void;
  /** Masque les actions réservées aux policiers. */
  readOnly?: boolean;
}

const priorities = {
  high: { label: "Priorité haute", className: "bg-red-600 text-white" },
  medium: { label: "Priorité moyenne", className: "bg-neutral-200" },
  low: { label: "Priorité basse", className: "border border-neutral-300" },
};

const ReportDetails = ({ report, onTake, onStatus, onNote, onShowMap, readOnly }: ReportActions & { report: TheftReport }) => {
  const [note, setNote] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const status = getStatus(report.status).id;
  const citizen = report.userId;
  const agent = report.assignedTo;

  const run = async (action: () => Promise<void>, success: string, failure: string) => {
    setIsBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ type: "success", text: success });
    } catch {
      setMessage({ type: "error", text: failure });
    } finally {
      setIsBusy(false);
    }
  };

  const handleNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    run(
      async () => {
        await onNote(report, note.trim());
        setNote("");
      },
      "La note est ajoutée au dossier.",
      "La note n'a pas été enregistrée. Réessayez.",
    );
  };

  return (
    <div className="border-t border-neutral-200 p-4 sm:p-5">
      {message && <FormMessage type={message.type}>{message.text}</FormMessage>}

      {!readOnly && (
        <div className="mb-7 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl bg-neutral-100 p-4">
          {!agent && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                run(
                  () => onTake(report),
                  "Ce dossier vous est confié. Le citoyen est prévenu.",
                  "Le dossier ne vous a pas été confié. Réessayez.",
                )
              }
              className={darkPillClass}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Prendre ce dossier
            </button>
          )}
          <div role="group" aria-label="Changer le statut" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">Statut</span>
            {statuses
              .filter(({ id }) => id !== "pending")
              .map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={status === id}
                  disabled={isBusy || status === id}
                  onClick={() =>
                    run(
                      () => onStatus(report, id),
                      `Le dossier est maintenant « ${label} ». Le citoyen est prévenu.`,
                      "Le statut n'a pas été modifié. Réessayez.",
                    )
                  }
                  className={cn(
                    pillClass,
                    "px-4 disabled:opacity-100",
                    status === id ? "bg-neutral-800 text-white" : "border border-neutral-400 bg-white hover:border-black",
                  )}
                >
                  {label}
                </button>
              ))}
          </div>
        </div>
      )}

      <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
        <div>
          <h3 className="mb-3 font-semibold">Engin volé</h3>
          <Details
            items={[
              ["Type", getVehicle(report.vehicleType).label],
              ["Marque", report.brand],
              ["Modèle", getModel(report)],
              ["Couleur", report.color],
              ["Plaque", report.licensePlate],
              ["Lieu du vol", report.location.address],
            ]}
          />
        </div>
        <div>
          <h3 className="mb-3 font-semibold">Propriétaire</h3>
          <Details
            items={[
              ["Nom", citizen?.displayName],
              ["Email", citizen?.email],
              ["Téléphone", citizen?.phone],
            ]}
          />
          <h3 className="mb-3 mt-6 font-semibold">Agent chargé du dossier</h3>
          {agent ? (
            <Details
              items={[
                ["Nom", agent.displayName],
                ["Grade", agent.grade],
                ["Unité", agent.unite],
              ]}
            />
          ) : (
            <p className="text-sm text-neutral-600">Personne pour le moment.</p>
          )}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Description</h3>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed">{report.description}</p>
          {report.photoURL && (
            <img src={report.photoURL} alt={`Photo : ${getTitle(report)}`} className="mt-4 max-h-72 rounded-2xl object-contain" />
          )}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Notes d'intervention</h3>
          {!!report.notes?.length && (
            <ul className="mb-4 space-y-3 text-sm">
              {report.notes.map((item, i) => (
                <li key={i}>
                  <span className="block text-neutral-600">{formatDate(item.createdAt)}</span>
                  <span className="break-words">{item.content}</span>
                </li>
              ))}
            </ul>
          )}
          {readOnly && !report.notes?.length && <p className="text-sm text-neutral-600">Aucune note.</p>}
          {!readOnly && (
            <form onSubmit={handleNote}>
              <label htmlFor={`note-${report._id}`} className="mb-1.5 block text-sm">
                Nouvelle note, visible par le citoyen
              </label>
              <textarea
                id={`note-${report._id}`}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required
                className={cn(fieldClass, "h-auto py-3")}
              />
              <button type="submit" disabled={isBusy} className={cn(darkPillClass, "mt-2")}>
                Ajouter la note
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {citizen?.phone && (
          <a href={`tel:${citizen.phone.replace(/\s/g, "")}`} className={outlinePillClass}>
            <Phone className="h-4 w-4" aria-hidden="true" />
            Appeler
          </a>
        )}
        {citizen?.email && (
          <a
            href={`mailto:${citizen.email}?subject=${encodeURIComponent(`Dossier ${report.reportId}`)}`}
            className={outlinePillClass}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Écrire un email
          </a>
        )}
        <button type="button" onClick={() => onShowMap(report)} className={outlinePillClass}>
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Voir sur la carte
        </button>
        <button type="button" onClick={() => downloadReportPDF(report)} className={outlinePillClass}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Télécharger le PDF
        </button>
      </div>
    </div>
  );
};

interface PoliceReportsProps extends ReportActions {
  reports: TheftReport[];
  openId: string | null;
  onToggle: (id: string | null) => void;
}

const PoliceReports = ({ reports, openId, onToggle, ...actions }: PoliceReportsProps) => {
  if (reports.length === 0) {
    return <p className={cn(cardClass, "text-sm")}>Aucun dossier ne correspond. Changez le statut ou la recherche.</p>;
  }

  return (
    <div className="space-y-3">
      {reports.map((report) => {
        const { icon: Icon } = getVehicle(report.vehicleType);
        const status = getStatus(report.status);
        const priority = priorities[report.priority] ?? priorities.medium;
        const open = openId === report._id;
        return (
          <article key={report._id} id={`dossier-${report._id}`} className="scroll-mt-4 overflow-hidden rounded-3xl bg-white">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => onToggle(open ? null : report._id)}
              className={cn(
                "flex w-full items-center gap-4 rounded-3xl p-4 text-left sm:p-5",
                focusRing,
                "focus-visible:-outline-offset-2",
              )}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-neutral-800 text-white">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  {getTitle(report)}
                  {report.licensePlate && <span className="ml-2 font-normal text-neutral-600">{report.licensePlate}</span>}
                </span>
                <span className="block text-sm text-neutral-600">
                  {formatDate(report.createdAt)}, {report.assignedTo?.displayName ?? "sans agent"}
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: status.color }} />
                    {status.label}
                  </span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs", priority.className)}>{priority.label}</span>
                </span>
              </span>
              <span className="hidden text-sm text-neutral-600 sm:block">{report.reportId}</span>
              <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform", open && "rotate-180")} aria-hidden="true" />
            </button>
            {open && <ReportDetails report={report} {...actions} />}
          </article>
        );
      })}
    </div>
  );
};

export default PoliceReports;
