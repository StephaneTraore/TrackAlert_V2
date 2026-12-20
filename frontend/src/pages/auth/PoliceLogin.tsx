import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import PoliceLayout from "@/components/auth/PoliceLayout";
import { focusRing, policeButtonClass, policeInputClass } from "@/components/auth/styles";
import api from "@/utils/api";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/lib/utils";

const PoliceLogin = () => {
  const [matricule, setMatricule] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  // Message transmis par la page de demande de compte
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>(location.state?.notice ?? null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsLoading(true);

    try {
      const { data } = await api.post("/auth/police/login", { matricule: matricule.trim(), password });

      // Le serveur renvoie le nom complet ; l'en-tête du tableau de bord attend prénom et nom
      const [firstName = "", ...lastName] = (data.user.displayName ?? "").split(" ");
      localStorage.setItem("token", data.token);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem(
        "userData",
        JSON.stringify({ firstName, lastName: lastName.join(" "), email: data.user.email, grade: data.user.grade })
      );

      navigate("/police/dashboard");
    } catch (error) {
      setError(getApiErrorMessage(error, "La connexion a échoué. Vérifiez vos informations."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PoliceLayout title="Espace police" subtitle="Accédez aux signalements de vol.">
      <form onSubmit={handleSubmit} className="mt-7">
        {error && <FormMessage type="error">{error}</FormMessage>}
        {notice && (
          <FormMessage type="success" className="bg-neutral-200">
            {notice}
          </FormMessage>
        )}

        <label htmlFor="matricule" className="mb-1.5 block pl-4 text-sm font-medium">
          Matricule
        </label>
        <input
          id="matricule"
          type="text"
          autoComplete="username"
          value={matricule}
          onChange={(e) => setMatricule(e.target.value)}
          required
          disabled={isLoading}
          className={policeInputClass}
        />

        <div className="mt-4">
          <PasswordField
            id="password"
            label="Mot de passe"
            labelPosition="above"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            disabled={isLoading}
            className={cn(policeInputClass, "pr-12")}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={cn("mt-6", policeButtonClass)}
        >
          {isLoading ? "Connexion en cours..." : "Se connecter"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-neutral-600">
        <span className="h-px flex-1 bg-black/25" />
        Pas encore d'accès ?
        <span className="h-px flex-1 bg-black/25" />
      </div>

      <Link
        to="/auth/police/signup"
        className={cn(
          "flex h-12 items-center justify-center rounded-full border-2 border-black bg-white text-sm font-semibold hover:bg-black hover:text-white",
          focusRing
        )}
      >
        Demander un compte
      </Link>
      <p className="mt-5 text-center text-sm">
        <Link
          to="/auth/citizen/login"
          className={cn("rounded font-semibold underline decoration-2 underline-offset-4 hover:no-underline", focusRing)}
        >
          Je suis un citoyen
        </Link>
      </p>
    </PoliceLayout>
  );
};

export default PoliceLogin;
