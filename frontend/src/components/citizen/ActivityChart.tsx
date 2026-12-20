import { cn } from "@/lib/utils";
import type { Notification, TheftReport } from "@/types";
import MonthlyLines from "./MonthlyLines";
import { glassCardClass } from "./styles";

interface ActivityChartProps {
  reports: TheftReport[];
  notifications: Notification[];
}

const ActivityChart = ({ reports, notifications }: ActivityChartProps) => (
  <section className={cn(glassCardClass, "flex flex-col")}>
    <h2 className="mb-2 text-lg font-semibold">Activité sur 6 mois</h2>
    <MonthlyLines
      series={[
        { label: "Signalements", unit: "signalement", items: reports },
        { label: "Messages reçus", unit: "message", items: notifications },
      ]}
    />
  </section>
);

export default ActivityChart;
