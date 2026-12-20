import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";
import { Fingerprint } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { darkPillClass } from "@/components/citizen/styles";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { getAuthErrorMessage } from "@/utils/authError";

const SecurityCard = ({ email, className }: { email: string; className: string }) => {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const sendLink = async () => {
    setState("sending");
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setState("sent");
    } catch (error) {
      setState("idle");
      setError(error instanceof FirebaseError ? getAuthErrorMessage(error) : "L'email n'a pas pu être envoyé. Réessayez.");
    }
  };

  return (
    <section className={cn(className, "flex flex-col items-center justify-center text-center")}>
      <Fingerprint className="h-14 w-14" strokeWidth={1.5} aria-hidden="true" />
      <h2 className="mt-4 text-lg font-semibold">Protégez votre compte</h2>
      {error && <FormMessage type="error" className="mb-0 mt-3 p-3 text-left">{error}</FormMessage>}
      {state === "sent" ? (
        <FormMessage type="success" className="mb-0 mt-3 bg-neutral-200 p-3 text-left">
          Email envoyé. Ouvrez le lien reçu pour choisir un nouveau mot de passe.
        </FormMessage>
      ) : (
        <>
          <p className="mt-1 text-sm text-neutral-600">Recevez par email un lien pour changer votre mot de passe.</p>
          <button type="button" onClick={sendLink} disabled={state === "sending"} className={cn(darkPillClass, "mt-4 rounded-xl")}>
            {state === "sending" ? "Envoi..." : "Changer le mot de passe"}
          </button>
        </>
      )}
    </section>
  );
};

export default SecurityCard;
