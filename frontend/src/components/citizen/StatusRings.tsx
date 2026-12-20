import { Download } from "lucide-react";
import { statuses, type ReportStatus } from "./reports";
import { cardClass, outlinePillClass } from "./styles";
import { cn } from "@/lib/utils";

interface StatusRingsProps {
  title: string;
  counts: Record<ReportStatus, number>;
  total: number;
  /** Absent s'il n'y a aucun dossier à télécharger. */
  onDownload?: () => void;
  className?: string;
}

const StatusRings = ({ title, counts, total, onDownload, className }: StatusRingsProps) => (
  <section className={cn(cardClass, "flex flex-col", className)}>
    <h2 className="text-lg font-semibold">{title}</h2>
    <div className="my-auto flex items-center justify-between gap-4 py-4">
      <ul className="space-y-2 text-sm">
        {statuses.map(({ id, label, color }) => (
          <li key={id} className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
            {label}
            <span className="font-semibold">{counts[id]}</span>
          </li>
        ))}
      </ul>
      <div className="relative h-28 w-28 min-[360px]:h-36 min-[360px]:w-36 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          {statuses.map(({ id, color }, i) => {
            const r = 56 - i * 7;
            return (
              <g key={id} fill="none" strokeWidth="4">
                <circle cx="60" cy="60" r={r} stroke="#F0F0F0" />
                {counts[id] > 0 && (
                  <circle
                    cx="60"
                    cy="60"
                    r={r}
                    stroke={color}
                    pathLength={100}
                    strokeDasharray={`${(counts[id] / total) * 100} 100`}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center text-xl font-semibold leading-none">
          {total}
          <span className="mt-1 text-xs font-normal text-neutral-600">{total > 1 ? "dossiers" : "dossier"}</span>
        </p>
      </div>
    </div>
    {onDownload && (
      <button type="button" onClick={onDownload} className={cn(outlinePillClass, "w-full")}>
        Dernier dossier en PDF
        <Download className="h-4 w-4" aria-hidden="true" />
      </button>
    )}
  </section>
);

export default StatusRings;
