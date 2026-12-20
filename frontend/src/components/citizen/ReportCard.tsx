import { Download, FileText, MapPin, MoreHorizontal } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import { downloadReportPDF } from "@/components/PDFExport";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";
import Dropdown from "./Dropdown";
import { formatDate, getTitle, getVehicle } from "./reports";
import { cardClass, menuItemClass } from "./styles";

interface ReportCardProps {
  report: TheftReport;
  /** Ligne sous le titre. */
  detail: string;
  tilted?: boolean;
  /** Bouton noir dans l'angle. */
  corner?: { label: string; icon: typeof MapPin };
  onOpen: (report: TheftReport) => void;
  onShowMap: (report: TheftReport) => void;
}

const ReportCard = ({ report, detail, tilted, corner, onOpen, onShowMap }: ReportCardProps) => {
  const { icon: Icon } = getVehicle(report.vehicleType);

  return (
    <article className={cn(cardClass, "relative flex min-h-44 flex-col has-[[aria-expanded=true]]:z-20", tilted && "md:rotate-2")}>
      <div className="flex items-start justify-between">
        <Icon className="h-7 w-7" aria-hidden="true" />
        <Dropdown
          label={`Actions pour ${getTitle(report)}`}
          trigger={<MoreHorizontal className="h-6 w-6" aria-hidden="true" />}
          triggerClassName={cn("-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-neutral-100", focusRing)}
        >
          <button type="button" onClick={() => onOpen(report)} className={menuItemClass}>
            Voir le dossier <FileText className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onShowMap(report)} className={menuItemClass}>
            Voir sur la carte <MapPin className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => downloadReportPDF(report)} className={menuItemClass}>
            Télécharger le PDF <Download className="h-4 w-4" aria-hidden="true" />
          </button>
        </Dropdown>
      </div>
      <h3 className="mt-3 break-words text-lg font-medium leading-snug">{getTitle(report)}</h3>
      <p className="text-sm text-neutral-600">{detail}</p>
      <p className="mt-auto pr-14 pt-3 text-sm text-neutral-600">{formatDate(report.createdAt)}</p>
      {corner && (
        <button
          type="button"
          aria-label={corner.label}
          onClick={() => onOpen(report)}
          className={cn(
            "absolute bottom-0 right-0 flex h-14 w-14 items-center justify-center rounded-br-3xl rounded-tl-2xl bg-neutral-800 text-white hover:bg-black",
            focusRing
          )}
        >
          <corner.icon className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </article>
  );
};

export default ReportCard;
