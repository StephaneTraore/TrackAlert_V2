import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AdminLayout from "@/components/auth/AdminLayout";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import { adminButtonClass, focusRing, insideInputClass, insideLabelClass } from "@/components/auth/styles";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store";
import { getAuthErrorMessage } from "@/utils/authError";

const getErrorMessage = (error: unknown) => {
  if (error instanceof FirebaseError) return getAuthErrorMessage(error);
  // Réponse du serveur quand le compte existe avec un autre rôle
  if (error instanceof Error && error.message === "Invalid role for this user") {
    return "Ce compte n'a pas accès à l'administration.";
  }
  return "Le serveur n'a pas pu ouvrir votre session. Réessayez dans quelques minutes.";
};

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  // Message transmis par la page d'inscription après la création du compte
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>(location.state?.notice ?? null);
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsLoading(true);

    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);

      if (!user.emailVerified) {
        setError("Votre email n'est pas encore vérifié. Ouvrez le lien reçu par email, puis reconnectez-vous.");
        return;
      }

      await login(await user.getIdToken(), "admin");
      navigate("/police/admin");
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout title="Gérez les accès de la police" subtitle="Connectez-vous à l'administration de TrackAlert.">
      <form onSubmit={handleSubmit} className="mt-8">
        {error && <FormMessage type="error">{error}</FormMessage>}
        {notice && <FormMessage type="success">{notice}</FormMessage>}

        <div className="relative">
          <label htmlFor="email" className={insideLabelClass}>
            Email professionnel
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
            className={insideInputClass}
          />
        </div>

        <div className="mt-3">
          <PasswordField
            id="password"
            label="Mot de passe"
            labelPosition="inside"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            disabled={isLoading}
            className={cn(insideInputClass, "pr-12")}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={cn("mt-5", adminButtonClass)}
        >
          {isLoading ? "Connexion en cours..." : "Se connecter"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/75">
        Pas encore de compte ?{" "}
        <Link
          to="/auth/admin/signup"
          className={cn(
            "rounded font-semibold text-ink underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink",
            focusRing
          )}
        >
          Créer un compte
        </Link>
      </p>
    </AdminLayout>
  );
};

export default AdminLogin;
