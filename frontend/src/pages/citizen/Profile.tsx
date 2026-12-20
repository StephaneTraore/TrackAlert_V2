import { useEffect, useState, type ReactNode } from "react";
import { sendPasswordResetEmail, signOut } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { ArrowLeft, ChevronRight, Lock, LogOut, Plus, User, type LucideIcon } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing, focusRingLight } from "@/components/auth/styles";
import Backdrop from "@/components/citizen/Backdrop";
import IdentityCard from "@/components/citizen/IdentityCard";
import MessagesMenu from "@/components/citizen/MessagesMenu";
import { getStatus } from "@/components/citizen/reports";
import { cardClass, darkCardClass, darkPillClass, fieldClass, roundButtonClass } from "@/components/citizen/styles";
import { useUser } from "@/hooks/useUser";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import useAppStore from "@/store/useAppStore";
import type { Notification } from "@/types";
import { logout } from "@/utils/auth";
import { getAuthErrorMessage } from "@/utils/authError";
import { isValidPhone } from "@/utils/phone";

type Profile = NonNullable<ReturnType<typeof useUser>["user"]>;
type Message = { type: "error" | "success"; text: string };

const rowClass = cn(
  "flex min-h-16 w-full items-center gap-4 rounded-2xl px-4 text-left font-medium hover:bg-neutral-100 sm:px-5",
  focusRing,
  "focus-visible:-outline-offset-2"
);

const RowContent = ({ icon: Icon, label, open }: { icon: LucideIcon; label: string; open?: boolean }) => (
  <>
    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
    {label}
    <ChevronRight className={cn("ml-auto h-5 w-5 transition-transform", open && "rotate-90")} aria-hidden="true" />
  </>
);

const Section = ({ icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={rowClass}>
        <RowContent icon={icon} label={label} open={open} />
      </button>
      {open && <div className="px-4 pb-6 pt-2 sm:px-5">{children}</div>}
    </div>
  );
};

interface InfoFormProps {
  user: Profile;
  onSave: (data: Partial<Profile>) => Promise<Profile>;
}

const InfoForm = ({ user, onSave }: InfoFormProps) => {
  const [name, setName] = useState(user.displayName ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { displayName: name.trim(), phone: phone.trim() };
    if (!data.displayName) return setMessage({ type: "error", text: "Indiquez votre nom." });
    if (data.phone && !isValidPhone(data.phone)) {
      return setMessage({ type: "error", text: "Le téléphone doit contenir 9 chiffres, par exemple 620 00 00 00." });
    }

    setMessage(null);
    setIsSaving(true);
    try {
      const saved = await onSave({ ...data, photoURL: user.photoURL });
      // Le serveur peut ignorer le téléphone : ne pas annoncer un enregistrement qui n'a pas eu lieu
      setMessage(
        (saved.phone ?? "") === data.phone
          ? { type: "success", text: "Vos informations sont enregistrées." }
          : { type: "error", text: "Votre nom est enregistré, mais le serveur n'a pas gardé le téléphone." }
      );
    } catch {
      setMessage({ type: "error", text: "Vos informations n'ont pas été enregistrées. Réessayez dans quelques minutes." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium">Nom complet</label>
        <input
          id="displayName"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={isSaving}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm font-medium">Téléphone</label>
        <input
          id="phone"
          type="tel"
          autoComplete="tel"
          placeholder="620 00 00 00"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={isSaving}
          className={fieldClass}
        />
      </div>
      <p className="text-sm text-neutral-600">Pour changer votre adresse email, contactez le support.</p>
      {message && <FormMessage type={message.type}>{message.text}</FormMessage>}
      <button type="submit" disabled={isSaving} className={cn(darkPillClass, "w-full")}>
        {isSaving ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
};

const PasswordReset = ({ email }: { email: string }) => {
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  const handleSend = async () => {
    setIsSending(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({ type: "success", text: "Email envoyé. Ouvrez le lien pour choisir un nouveau mot de passe." });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof FirebaseError ? getAuthErrorMessage(error) : "L'email n'est pas parti. Réessayez.",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <p className="mb-4 break-words text-sm text-neutral-600">Nous enverrons un lien de changement à {email}.</p>
      {message && <FormMessage type={message.type}>{message.text}</FormMessage>}
      <button type="button" onClick={handleSend} disabled={isSending} className={cn(darkPillClass, "w-full")}>
        {isSending ? "Envoi..." : "Recevoir le lien"}
      </button>
    </>
  );
};

const ProfilePage = () => {
  const { user, loading, updateProfile } = useUser();
  const { theftReports, fetchTheftReports, notifications, fetchNotifications, markAsRead, error } = useAppStore();
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();
  const userId = user?._id;

  useEffect(() => {
    if (userId) Promise.all([fetchTheftReports(), fetchNotifications()]).finally(() => setLoaded(true));
  }, [userId, fetchTheftReports, fetchNotifications]);

  if (!loading && !user) return <Navigate to="/auth/citizen/login" replace />;

  const openNotification = (notification: Notification) => {
    if (!notification.read) markAsRead(notification.id);
    navigate("/app", { state: { view: "reports", openId: notification.relatedToId } });
  };

  const handleLogout = async () => {
    await signOut(auth);
    logout();
  };

  const known = loaded && !(error && theftReports.length === 0);
  const count = (status: string) => theftReports.filter((r) => getStatus(r.status).id === status).length;
  const stats = [
    { value: theftReports.length, label: "Signalés", filter: "all", color: "bg-neutral-300" },
    { value: count("en_cours"), label: "En cours", filter: "en_cours", color: "bg-neutral-200" },
    { value: count("retrouve"), label: "Retrouvés", filter: "retrouve", color: "bg-white" },
  ];

  return (
    <div className="relative min-h-screen bg-neutral-300 font-landing text-neutral-900 antialiased">
      <Backdrop />

      <div className="relative mx-auto max-w-5xl px-4 pb-8 pt-4 lg:py-10">
        <div className="lg:rounded-[2.5rem] lg:border lg:border-white/80 lg:bg-white/20 lg:p-6">
          <header className="relative z-30 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/app" aria-label="Retour au tableau de bord" title="Retour au tableau de bord" className={roundButtonClass}>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </Link>
              <h1 className="text-3xl font-semibold tracking-tight">Mon profil</h1>
            </div>
            <MessagesMenu notifications={notifications} onOpen={openNotification} />
          </header>

          {!user ? (
            <p role="status" className={cn(cardClass, "text-sm")}>Chargement de votre profil...</p>
          ) : (
            <main className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
              <div className="space-y-4">
                <IdentityCard
                  name={user.displayName}
                  photoURL={user.photoURL}
                  onSavePhoto={(photoURL) => updateProfile({ displayName: user.displayName, photoURL })}
                >
                  {user.email}
                </IdentityCard>

                <section className={darkCardClass}>
                  <h2 className="text-lg font-semibold">Mes dossiers</h2>
                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    {stats.map(({ value, label, filter, color }) => (
                      <Link
                        key={label}
                        to="/app"
                        state={{ view: "reports", filter }}
                        className={cn("rounded-2xl px-1 py-4 text-center text-neutral-900 hover:bg-neutral-400", color, focusRingLight)}
                      >
                        <span className="block text-3xl font-semibold">{known ? value : "–"}</span>
                        <span className="text-xs">{label}</span>
                      </Link>
                    ))}
                  </div>
                </section>

                <Link
                  to="/app"
                  state={{ view: "report" }}
                  className={cn(
                    "flex min-h-16 items-center justify-center gap-2 rounded-3xl border border-dashed border-neutral-700 font-medium hover:bg-white/60",
                    focusRing
                  )}
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                  Signaler un vol
                </Link>
              </div>

              <section aria-label="Réglages du compte" className={cn(cardClass, "divide-y divide-neutral-200 p-2")}>
                <Section icon={User} label="Mes informations">
                  <InfoForm user={user} onSave={updateProfile} />
                </Section>
                <Section icon={Lock} label="Mot de passe">
                  <PasswordReset email={user.email} />
                </Section>
                <div>
                  <button type="button" onClick={handleLogout} className={rowClass}>
                    <LogOut className="h-5 w-5" aria-hidden="true" />
                    Déconnexion
                  </button>
                </div>
              </section>
            </main>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
