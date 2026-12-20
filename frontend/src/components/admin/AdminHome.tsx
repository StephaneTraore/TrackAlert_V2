import type { ReactNode } from "react";
import { Clock, UserCheck, UserX } from "lucide-react";
import { focusRing } from "@/components/auth/styles";
import { countByMonth, lastMonths } from "@/components/citizen/monthly";
import { formatDate } from "@/components/citizen/reports";
import { darkPillClass, outlinePillClass } from "@/components/citizen/styles";
import { cn } from "@/lib/utils";
import { getName, statusClasses, statusLabels, type AccountStatus, type AdminUser, type AdminView, type PoliceAccount } from "./accounts";
import AdminAvatar from "./AdminAvatar";
import BadgeStack from "./BadgeStack";
import Gauge from "./Gauge";
import RequestsChart from "./RequestsChart";
import SecurityCard from "./SecurityCard";

interface AdminHomeProps {
  admin: AdminUser;
  accounts: PoliceAccount[];
  /** Demandes en attente, de la plus ancienne à la plus récente. */
  pending: PoliceAccount[];
  counts: Record<AccountStatus, number>;
  onNavigate: (view: AdminView) => void;
  onOpen: (account: PoliceAccount) => void;
}

const card = "min-w-0 rounded-2xl bg-white p-5";
const tile = cn("flex min-h-24 min-w-0 items-center gap-3 rounded-2xl p-4 text-left sm:px-5", focusRing);

const Figure = ({ label, value }: { label: string; value: ReactNode }) => (
  <span className="min-w-0">
    <span className="block text-sm">{label}</span>
    <span className="block text-2xl font-semibold tracking-tight">{value}</span>
  </span>
);

const countDistinct = (values: (string | undefined)[]) =>
  new Set(values.filter(Boolean).map((value) => value!.trim().toLowerCase())).size;

const AdminHome = ({ admin, accounts, pending, counts, onNavigate, onOpen }: AdminHomeProps) => {
  const recent = countByMonth(accounts, lastMonths(5));
  const recentMax = Math.max(1, ...recent);
  const processed = counts.approved + counts.rejected;
  const percent = accounts.length ? Math.round((processed / accounts.length) * 100) : 0;
  const approved = accounts.filter((account) => account.status === "approved");
  const next = pending[0];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <button type="button" onClick={() => onNavigate("all")} className={cn(tile, "justify-between bg-white hover:bg-neutral-100")}>
        <Figure label="Demandes ce mois" value={recent[4]} />
        <span aria-hidden="true" className="hidden h-12 items-end gap-2 sm:flex">
          {recent.map((value, i) => (
            <span key={i} className="flex h-full w-1.5 items-end rounded-full bg-neutral-200">
              <span className="w-full rounded-full bg-neutral-900" style={{ height: `${(value / recentMax) * 100}%` }} />
            </span>
          ))}
        </span>
      </button>
      {(
        [
          ["approved", "Agents approuvés", UserCheck],
          ["rejected", "Demandes rejetées", UserX],
        ] as const
      ).map(([status, label, Icon]) => (
        <button key={status} type="button" onClick={() => onNavigate(status)} className={cn(tile, "bg-white hover:bg-neutral-100")}>
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-200 sm:flex">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <Figure label={label} value={counts[status]} />
        </button>
      ))}
      <button
        type="button"
        onClick={() => onNavigate("pending")}
        className={cn(tile, "justify-between bg-gradient-to-br from-neutral-600 to-black text-white hover:from-neutral-700")}
      >
        <Figure label="En attente" value={counts.pending} />
        <Clock className="hidden h-8 w-8 sm:block" strokeWidth={1.5} aria-hidden="true" />
      </button>

      <section className={cn(card, "col-span-2 flex min-h-72 flex-col")}>
        <h2 className="text-lg font-semibold">Demandes d'accès sur un an</h2>
        <RequestsChart accounts={accounts} />
      </section>

      <section className={cn(card, "col-span-2 flex flex-col sm:col-span-1")}>
        <h2 className="text-lg font-semibold">Demandes traitées</h2>
        <p className="mt-1 text-sm text-neutral-600">
          <span className="block text-2xl font-semibold text-neutral-900">
            {processed} sur {accounts.length}
          </span>
          Approuvées ou rejetées depuis le début.
        </p>
        <Gauge percent={percent} label="des demandes traitées" />
      </section>

      <section className={cn(card, "col-span-2 flex flex-col items-center justify-center text-center sm:col-span-1")}>
        <AdminAvatar name={admin.displayName} photoURL={admin.photoURL} className="h-16 w-16 bg-neutral-200 text-xl" />
        <h2 className="mt-3 max-w-full break-words text-lg font-semibold">{admin.displayName}</h2>
        <p className="max-w-full break-words text-sm text-neutral-600">{admin.email}</p>
        <dl className="mt-3 grid w-full grid-cols-3 gap-1">
          {[
            ["Agents", approved.length],
            ["Unités", countDistinct(approved.map((a) => a.unite))],
            ["Postes", countDistinct(approved.map((a) => a.commissariat))],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-neutral-600">{label}</dt>
              <dd className="text-xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => onNavigate("profile")} className={cn(outlinePillClass, "mt-3 rounded-xl")}>
          Voir mon profil
        </button>
      </section>

      <section className={cn(card, "col-span-2 grid grid-cols-1 items-center gap-5 sm:grid-cols-2")}>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{next ? "Prochaine demande à valider" : "Aucune demande en attente"}</h2>
          {next ? (
            <p className="mt-2 break-words text-sm leading-relaxed text-neutral-600">
              <span className="block font-semibold text-neutral-900">{getName(next)}</span>
              {[next.grade, next.commissariat].filter(Boolean).join(", ")}
              <span className="block">Reçue le {formatDate(next.createdAt)}</span>
            </p>
          ) : (
            <p className="mt-2 text-sm text-neutral-600">Les nouvelles demandes des policiers apparaîtront ici.</p>
          )}
          <button type="button" onClick={() => (next ? onOpen(next) : onNavigate("all"))} className={cn(darkPillClass, "mt-5 rounded-xl")}>
            {next ? "Examiner la demande" : "Voir tous les comptes"}
          </button>
        </div>
        <BadgeStack accounts={pending} />
      </section>

      <section className={cn(card, "col-span-2 sm:col-span-1")}>
        <h2 className="text-lg font-semibold">Dernières demandes</h2>
        {accounts.length === 0 && <p className="mt-3 text-sm text-neutral-600">Aucune demande pour le moment.</p>}
        <ul className="mt-3 space-y-1">
          {accounts.slice(0, 4).map((account) => (
            <li key={account._id}>
              <button
                type="button"
                onClick={() => onOpen(account)}
                className={cn("flex w-full items-center gap-3 rounded-lg py-2 pr-1 text-left hover:bg-neutral-100", focusRing)}
              >
                <span aria-hidden="true" className="h-9 w-1 shrink-0 rounded-full bg-neutral-900" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{getName(account)}</span>
                  <span className="block truncate text-xs text-neutral-600">{formatDate(account.createdAt)}</span>
                </span>
                <span className={cn("shrink-0 rounded-full px-2 py-1 text-xs font-medium", statusClasses[account.status])}>
                  {statusLabels[account.status]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <SecurityCard email={admin.email} className={cn(card, "col-span-2 sm:col-span-1")} />
    </div>
  );
};

export default AdminHome;
