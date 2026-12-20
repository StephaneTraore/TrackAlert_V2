import { useState } from "react";
import { countByMonth, lastMonths, plural, toPath } from "@/components/citizen/monthly";
import { cn } from "@/lib/utils";
import type { PoliceAccount } from "./accounts";

const MONTHS = 12;

/** Demandes reçues par mois, sur un an. */
const RequestsChart = ({ accounts }: { accounts: PoliceAccount[] }) => {
  const [active, setActive] = useState(MONTHS - 1);
  const months = lastMonths(MONTHS);
  const values = countByMonth(accounts, months);
  const max = Math.max(1, ...values);
  const x = (i: number) => ((i + 0.5) / MONTHS) * 100;
  const y = (value: number) => 96 - (value / max) * 86;
  const line = toPath(values.map((value, i) => [x(i), y(value)]));
  const describe = (i: number) =>
    `${months[i].toLocaleDateString("fr-FR", { month: "long", year: "numeric" })} : ${plural(values[i], "demande")}`;

  return (
    <div className="mt-5 flex flex-1 flex-col">
      <p aria-hidden="true" className="text-sm first-letter:uppercase">{describe(active)}</p>
      <div className="relative mt-3 min-h-32 flex-1">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="demandes" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#171717" stopOpacity="0.22" />
              <stop offset="1" stopColor="#171717" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line}V96H${x(0)}Z`} fill="url(#demandes)" />
          <path d="M0 96H100" stroke="#171717" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
          <path d={`M${x(active)} ${y(values[active])}V96`} stroke="#171717" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d={line} fill="none" stroke="#171717" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          aria-hidden="true"
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-900 ring-2 ring-white"
          style={{ left: `${x(active)}%`, top: `${y(values[active])}%` }}
        />
        <div className="absolute inset-x-0 -bottom-7 top-0 grid grid-cols-12">
          {months.map((month, i) => (
            <button
              key={month.getTime()}
              type="button"
              aria-label={describe(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="flex items-end justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            >
              <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs uppercase", i === active && "bg-neutral-900 text-white")}>
                {month.toLocaleDateString("fr-FR", { month: "narrow" })}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-7" />
    </div>
  );
};

export default RequestsChart;
