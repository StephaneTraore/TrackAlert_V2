import { getInitials, getStatus } from "@/components/citizen/reports";
import { cardClass } from "@/components/citizen/styles";
import type { TheftReport } from "@/types";

export interface PoliceAgent {
  _id: string;
  firstName: string;
  lastName: string;
  grade?: string;
  unite?: string;
  commissariat?: string;
}

interface TeamCardProps {
  /** null si la liste n'a pas pu être chargée. */
  agents: PoliceAgent[] | null;
  reports: TheftReport[];
}

const MAX_AGENTS = 4;

const TeamCard = ({ agents, reports }: TeamCardProps) => {
  const team = (agents ?? [])
    .map((agent) => ({
      ...agent,
      name: `${agent.firstName} ${agent.lastName}`,
      open: reports.filter((r) => r.assignedTo?._id === agent._id && getStatus(r.status).id === "en_cours").length,
    }))
    .sort((a, b) => b.open - a.open);

  return (
    <section className={cardClass}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Équipe</h2>
        {team.length > 0 && (
          <span className="text-sm text-neutral-600">
            {team.length} agent{team.length > 1 ? "s" : ""}
          </span>
        )}
      </div>
      {team.length === 0 && (
        <p className="py-4 text-sm text-neutral-600">
          {agents ? "Aucun agent validé pour le moment." : "La liste des agents n'a pas pu être chargée."}
        </p>
      )}
      <ul className="space-y-2">
        {team.slice(0, MAX_AGENTS).map(({ _id, name, grade, unite, open }) => (
          <li key={_id} className="flex items-center gap-3 text-sm">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-xs font-semibold text-white">
              {getInitials(name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{name}</span>
              <span className="block truncate text-xs text-neutral-600">{[grade, unite].filter(Boolean).join(", ")}</span>
            </span>
            <span className="shrink-0 text-xs text-neutral-600">{open} en cours</span>
          </li>
        ))}
      </ul>
      {team.length > MAX_AGENTS && <p className="mt-3 text-xs text-neutral-600">et {team.length - MAX_AGENTS} de plus</p>}
    </section>
  );
};

export default TeamCard;
