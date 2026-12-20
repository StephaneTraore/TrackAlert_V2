import { useState } from "react";
import { Check, X } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { formatDate, getInitials } from "@/components/citizen/reports";
import { darkPillClass, outlinePillClass } from "@/components/citizen/styles";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/utils/apiError";
import { getName, statusClasses, statusLabels, type PoliceAccount } from "./accounts";

interface AccountCardProps {
  account: PoliceAccount;
  onDecide: (account: PoliceAccount, approved: boolean) => Promise<void>;
}

const AccountCard = ({ account, onDecide }: AccountCardProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = getName(account);
  const details = [
    ["Matricule", account.matricule],
    ["Unité", account.unite],
    ["Commissariat", account.commissariat],
    ["Email", account.email],
    ["Téléphone", account.phone],
    ["Demande reçue le", formatDate(account.createdAt)],
  ];

  const decide = async (approved: boolean) => {
    setIsSaving(true);
    setError(null);
    try {
      await onDecide(account, approved);
    } catch (error) {
      setError(getApiErrorMessage(error, "La décision n'a pas pu être enregistrée."));
    } finally {
      setIsSaving(false);
      setIsConfirming(false);
    }
  };

  return (
    <article id={`compte-${account._id}`} className="min-w-0 scroll-mt-6 rounded-2xl bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-200 font-semibold">
          {getInitials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-lg font-semibold leading-tight">{name}</h2>
          <p className="text-sm text-neutral-600">{account.grade}</p>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-medium", statusClasses[account.status])}>{statusLabels[account.status]}</span>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-neutral-600">{label}</dt>
            <dd className="break-words text-sm font-medium">{value || "Non précisé"}</dd>
          </div>
        ))}
        {account.justification && (
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-neutral-600">Justification</dt>
            <dd className="break-words text-sm">{account.justification}</dd>
          </div>
        )}
      </dl>

      {error && <FormMessage type="error" className="mb-0 mt-4">{error}</FormMessage>}
      {account.status === "pending" &&
        (isConfirming ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p className="w-full text-sm">Rejeter la demande de {name} ? Vous ne pourrez pas l'annuler ici.</p>
            <button type="button" disabled={isSaving} onClick={() => decide(false)} className={cn(darkPillClass, "rounded-xl")}>
              {isSaving ? "Enregistrement..." : "Confirmer le rejet"}
            </button>
            <button type="button" disabled={isSaving} onClick={() => setIsConfirming(false)} className={cn(outlinePillClass, "rounded-xl")}>
              Annuler
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" aria-label={`Approuver ${name}`} disabled={isSaving} onClick={() => decide(true)} className={cn(darkPillClass, "flex-1 rounded-xl sm:flex-none")}>
              <Check className="h-4 w-4" aria-hidden="true" />
              {isSaving ? "Enregistrement..." : "Approuver"}
            </button>
            <button type="button" aria-label={`Rejeter ${name}`} disabled={isSaving} onClick={() => setIsConfirming(true)} className={cn(outlinePillClass, "flex-1 rounded-xl sm:flex-none")}>
              <X className="h-4 w-4" aria-hidden="true" />
              Rejeter
            </button>
          </div>
        ))}
    </article>
  );
};

export default AccountCard;
