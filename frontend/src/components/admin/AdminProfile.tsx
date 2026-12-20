import { useState } from "react";
import { LogOut } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { focusRingLight } from "@/components/auth/styles";
import IdentityCard from "@/components/citizen/IdentityCard";
import { cardClass, darkCardClass, darkPillClass, fieldClass, outlinePillClass } from "@/components/citizen/styles";
import { cn } from "@/lib/utils";
import type { AccountStatus, AdminUser, AdminView } from "./accounts";
import SecurityCard from "./SecurityCard";

interface AdminProfileProps {
  admin: AdminUser;
  /** null tant que les comptes ne sont pas chargés. */
  counts: Record<AccountStatus, number> | null;
  onSave: (data: { displayName: string; photoURL?: string }) => Promise<unknown>;
  onNavigate: (view: AdminView) => void;
  onLogout: () => void;
}

const figures: { status: AccountStatus; label: string; className: string }[] = [
  { status: "pending", label: "En attente", className: "bg-neutral-300" },
  { status: "approved", label: "Approuvés", className: "bg-neutral-200" },
  { status: "rejected", label: "Rejetés", className: "bg-white" },
];

const AdminProfile = ({ admin, counts, onSave, onNavigate, onLogout }: AdminProfileProps) => {
  const [name, setName] = useState(admin.displayName);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setMessage({ type: "error", text: "Indiquez votre nom." });
    setMessage(null);
    setIsSaving(true);
    try {
      await onSave({ displayName: name.trim(), photoURL: admin.photoURL });
      setMessage({ type: "success", text: "Votre nom est enregistré." });
    } catch {
      setMessage({ type: "error", text: "Votre nom n'a pas été enregistré. Réessayez dans quelques minutes." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid max-w-5xl grid-cols-1 items-start gap-4 md:grid-cols-2">
      <div className="space-y-4">
        <IdentityCard
          name={admin.displayName}
          photoURL={admin.photoURL}
          onSavePhoto={(photoURL) => onSave({ displayName: admin.displayName, photoURL })}
        >
          Administrateur
        </IdentityCard>
        <section className={darkCardClass}>
          <h2 className="text-lg font-semibold">Comptes des policiers</h2>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {figures.map(({ status, label, className }) => (
              <button
                key={status}
                type="button"
                onClick={() => onNavigate(status)}
                className={cn("rounded-2xl px-1 py-4 text-center text-neutral-900 hover:bg-neutral-400", className, focusRingLight)}
              >
                <span className="block text-3xl font-semibold">{counts ? counts[status] : "–"}</span>
                <span className="text-xs">{label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-4">
        <section className={cardClass}>
          <h2 className="mb-4 text-lg font-semibold">Mes informations</h2>
          <form onSubmit={handleSubmit}>
            <label htmlFor="adminName" className="mb-1.5 block text-sm font-medium">
              Nom complet
            </label>
            <input
              id="adminName"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isSaving}
              className={fieldClass}
            />
            <p className="mt-4 text-sm font-medium">Email</p>
            <p className="mt-1 break-words text-sm text-neutral-600">{admin.email}</p>
            {message && (
              <FormMessage type={message.type} className={cn("mb-0 mt-4", message.type === "success" && "bg-neutral-200")}>
                {message.text}
              </FormMessage>
            )}
            <button type="submit" disabled={isSaving} className={cn(darkPillClass, "mt-5 w-full")}>
              {isSaving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </form>
        </section>
        <SecurityCard email={admin.email} className={cardClass} />
        <button type="button" onClick={onLogout} className={cn(outlinePillClass, "w-full")}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Déconnexion
        </button>
      </div>
    </div>
  );
};

export default AdminProfile;
