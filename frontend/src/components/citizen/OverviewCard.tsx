import { focusRingLight } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import { getStatus, type ReportStatus } from "./reports";
import { darkCardClass } from "./styles";

const tiles: { id: ReportStatus; className: string }[] = [
  { id: "pending", className: "bg-neutral-300" },
  { id: "en_cours", className: "bg-neutral-200" },
  { id: "retrouve", className: "bg-white" },
];

interface OverviewCardProps {
  figures: { value: number; label: string }[];
  counts: Record<ReportStatus, number>;
  onStatus: (status: ReportStatus) => void;
}

const OverviewCard = ({ figures, counts, onStatus }: OverviewCardProps) => (
  <section className={cn(darkCardClass, "flex flex-col")}>
    <h2 className="text-lg font-semibold">Vue d'ensemble</h2>
    <dl className="my-auto flex gap-8 py-5">
      {figures.map(({ value, label }) => (
        <div key={label} className="flex flex-row-reverse items-center gap-3">
          <dt className="max-w-20 text-sm leading-tight text-neutral-300">{label}</dt>
          <dd className="text-4xl font-semibold tracking-tight">{value}</dd>
        </div>
      ))}
    </dl>
    <div className="grid grid-cols-3 gap-2.5">
      {tiles.map(({ id, className }) => (
        <button
          key={id}
          type="button"
          onClick={() => onStatus(id)}
          className={cn("rounded-2xl px-1 py-4 text-center text-neutral-900 hover:bg-neutral-400", className, focusRingLight)}
        >
          <span className="block text-3xl font-semibold">{counts[id]}</span>
          <span className="text-xs">{getStatus(id).label}</span>
        </button>
      ))}
    </div>
  </section>
);

export default OverviewCard;
