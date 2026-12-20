import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/auth/AuthLayout";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import { focusRing, inputClass } from "@/components/auth/styles";
import { getAuthErrorMessage } from "@/utils/authError";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";

const CitizenLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Message transmis par la page d'inscription après la création du compte
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>(location.state?.notice ?? null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Vérifier si l'email a été vérifié
      if (!userCredential.user.emailVerified) {
        // Renvoyer l'email de vérification
        await sendEmailVerification(userCredential.user);
        setError("Veuillez vérifier votre email avant de vous connecter. Un nouvel email de vérification vient de vous être envoyé.");
        return;
      }

      const token = await userCredential.user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.removeItem('refreshToken');
      
      toast({
        title: "Connexion réussie",
        description: "Bienvenue sur TrackAlert !",
      });

      navigate("/app");
    } catch (error) {
      if (error instanceof FirebaseError) {
        setError(getAuthErrorMessage(error));
      } else {
        setError("Une erreur inattendue s'est produite.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setIsLoading(true);
    
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken();
      localStorage.setItem('token', token);
      localStorage.removeItem('refreshToken');
      
      toast({
        title: "Connexion Google réussie",
        description: "Bienvenue sur TrackAlert !",
      });

      navigate("/app");
    } catch (error) {
      if (error instanceof FirebaseError) {
        setError(getAuthErrorMessage(error));
      } else {
        setError("Une erreur s'est produite lors de la connexion avec Google.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setNotice(null);

    if (!email) {
      setError("Saisissez votre email ci-dessus, puis cliquez à nouveau sur « Mot de passe oublié ? ».");
      return;
    }

    const confirmation = "Si un compte existe avec cet email, vous allez recevoir un lien de réinitialisation.";
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setNotice(confirmation);
    } catch (error) {
      if (error instanceof FirebaseError && error.code === "auth/user-not-found") {
        setNotice(confirmation);
      } else if (error instanceof FirebaseError) {
        setError(getAuthErrorMessage(error));
      } else {
        setError("Une erreur inattendue s'est produite.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bonjour"
      subtitle="Connectez-vous pour signaler un vol et suivre vos dossiers."
      action={{ to: "/auth/citizen/signup", label: "Créer un compte" }}
    >
      <form onSubmit={handleSubmit} className="mt-8">
        {error && <FormMessage type="error">{error}</FormMessage>}
        {notice && <FormMessage type="success">{notice}</FormMessage>}

        <label htmlFor="email" className="sr-only">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
          disabled={isLoading}
          className={inputClass}
        />

        <div className="mt-3">
          <PasswordField
            id="password"
            label="Mot de passe"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            disabled={isLoading}
          />
        </div>

        <div className="mt-1 text-right">
          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={isLoading}
            className={`min-h-11 rounded-md text-sm font-medium underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink ${focusRing}`}
          >
            Mot de passe oublié ?
          </button>
        </div>

        <div className="my-2 flex items-center justify-center gap-4 text-sm text-ink/70">
          <span className="h-px w-10 bg-ink/25" />
          ou
          <span className="h-px w-10 bg-ink/25" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={`mt-3 flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-ink/45 text-sm font-medium hover:bg-mist disabled:opacity-60 ${focusRing}`}
        >
          Continuer avec Google
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"/>
                <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"/>
                <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"/>
                <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"/>
              </g>
            </svg>
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className={`mt-5 h-14 w-full rounded-full bg-black text-base font-semibold text-white shadow-lg shadow-black/25 hover:bg-neutral-700 disabled:opacity-60 ${focusRing}`}
        >
          {isLoading ? "Veuillez patienter..." : "Se connecter"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/75">
        Pas encore de compte ?{" "}
        <Link
          to="/auth/citizen/signup"
          className={`rounded font-semibold text-ink underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink ${focusRing}`}
        >
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  );
};

export default CitizenLogin;
