import { useState } from "react";
import { cn } from "@/lib/utils";
import { countByMonth, lastMonths, plural, toPath } from "./monthly";

const MONTHS = 6;

const lines = [
  { color: "#262626", dash: undefined },
  { color: "#6B6B6B", dash: "5 4" },
];

interface MonthlyLinesProps {
  /** Deux séries au maximum : trait plein, puis pointillé. */
  series: { label: string; unit: string; items: { createdAt: string }[] }[];
}

/** Nombre d'éléments par mois, sur les six derniers mois. */
const MonthlyLines = ({ series: data }: MonthlyLinesProps) => {
  const [active, setActive] = useState(MONTHS - 1);
  const months = lastMonths(MONTHS);
  const series = data.map(({ label, unit, items }, i) => ({ label, unit, values: countByMonth(items, months), ...lines[i] }));
  const describe = (i: number) => series.map(({ unit, values }) => plural(values[i], unit)).join(", ");
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i: number) => ((i + 0.5) / MONTHS) * 100;
  const y = (value: number) => 96 - (value / max) * 86;

  return (
    <>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map(({ label, color, dash }) => (
          <li key={label} className="flex items-center gap-2">
            <svg width="18" height="4" aria-hidden="true">
              <path d="M0 2H18" stroke={color} strokeWidth="2" strokeDasharray={dash} />
            </svg>
            {label}
          </li>
        ))}
      </ul>

      <div className="relative mt-10 min-h-32 flex-1">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[y(max), y(0)].map((line) => (
            <path key={line} d={`M0 ${line}H100`} stroke="#262626" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`M${x(active)} 0V96`} stroke="#262626" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
          {series.map(({ label, values, color, dash }) => (
            <path
              key={label}
              d={toPath(values.map((value, i) => [x(i), y(value)]))}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeDasharray={dash}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {series.map(({ label, values, color }) => (
          <span
            key={label}
            aria-hidden="true"
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
            style={{ left: `${x(active)}%`, top: `${y(values[active])}%`, backgroundColor: color }}
          />
        ))}
        <p
          aria-hidden="true"
          className="absolute bottom-full whitespace-nowrap rounded-lg bg-neutral-800 px-2.5 py-1 text-xs text-white"
          style={{ left: `${x(active)}%`, transform: `translateX(-${x(active)}%)` }}
        >
          {describe(active)}
        </p>
        <div className="absolute inset-x-0 -bottom-9 top-0 grid grid-cols-6">
          {months.map((month, i) => (
            <button
              key={month.getTime()}
              type="button"
              aria-label={`${month.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })} : ${describe(i)}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="flex items-end justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            >
              <span className={cn("rounded-full px-2 py-1 text-xs", i === active && "bg-neutral-800 text-white")}>
                {month.toLocaleDateString("fr-FR", { month: "short" })}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-9" />
    </>
  );
};

export default MonthlyLines;
