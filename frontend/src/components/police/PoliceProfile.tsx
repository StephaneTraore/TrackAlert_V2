import { LogOut } from "lucide-react";
import Details from "@/components/citizen/Details";
import IdentityCard from "@/components/citizen/IdentityCard";
import { getStatus, type ReportStatus } from "@/components/citizen/reports";
import { cardClass, darkCardClass, outlinePillClass } from "@/components/citizen/styles";
import { cn } from "@/lib/utils";
import type { TheftReport } from "@/types";
import type { Officer } from "./officer";

interface PoliceProfileProps {
  officer: Officer;
  reports: TheftReport[];
  onSavePhoto: (photoURL: string) => Promise<unknown>;
  onLogout: () => void;
}

const figures: { status: ReportStatus; label: string; className: string }[] = [
  { status: "en_cours", label: "En cours", className: "bg-neutral-300" },
  { status: "retrouve", label: "Retrouvés", className: "bg-neutral-200" },
  { status: "clos", label: "Clos", className: "bg-white" },
];

const PoliceProfile = ({ officer, reports, onSavePhoto, onLogout }: PoliceProfileProps) => {
  const mine = reports.filter((r) => officer._id && r.assignedTo?._id === officer._id);

  return (
    <div className="grid max-w-5xl grid-cols-1 items-start gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <IdentityCard name={officer.displayName} photoURL={officer.photoURL} onSavePhoto={onSavePhoto}>
          {officer.grade}
        </IdentityCard>
        <section className={darkCardClass}>
          <h2 className="text-lg font-semibold">Mes enquêtes</h2>
          <dl className="mt-4 grid grid-cols-3 gap-2.5">
            {figures.map(({ status, label, className }) => (
              <div key={status} className={cn("flex flex-col-reverse rounded-2xl px-1 py-4 text-center text-neutral-900", className)}>
                <dt className="text-xs">{label}</dt>
                <dd className="text-3xl font-semibold">
                  {officer._id ? mine.filter((r) => getStatus(r.status).id === status).length : "–"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className={cardClass}>
        <h2 className="mb-4 text-lg font-semibold">Mes informations</h2>
        <Details
          items={[
            ["Matricule", officer.matricule],
            ["Grade", officer.grade],
            ["Unité", officer.unite],
            ["Commissariat", officer.commissariat],
            ["Email", officer.email],
            ["Téléphone", officer.phone],
          ]}
        />
        <p className="mt-5 text-sm text-neutral-600">Une information est fausse ? Demandez la correction à un administrateur.</p>
        <button type="button" onClick={onLogout} className={cn(outlinePillClass, "mt-5 w-full")}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Déconnexion
        </button>
      </section>
    </div>
  );
};

export default PoliceProfile;
