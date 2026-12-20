import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import PoliceLayout from "@/components/auth/PoliceLayout";
import { focusRing, policeButtonClass, policeInputClass } from "@/components/auth/styles";
import api from "@/utils/api";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/lib/utils";

const emptyForm = {
  matricule: "",
  grade: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  unite: "",
  commissariat: "",
  justification: "",
  password: "",
  confirmPassword: "",
};

type FieldName = keyof typeof emptyForm;

const textFields: { name: FieldName; label: string; type?: string; autoComplete?: string }[] = [
  { name: "matricule", label: "Matricule", autoComplete: "username" },
  { name: "grade", label: "Grade" },
  { name: "firstName", label: "Prénom", autoComplete: "given-name" },
  { name: "lastName", label: "Nom", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Téléphone", type: "tel", autoComplete: "tel" },
  { name: "unite", label: "Unité" },
  { name: "commissariat", label: "Commissariat" },
];

const labelClass = "mb-1.5 block pl-4 text-sm font-medium";

const PoliceSignup = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const setField = (name: FieldName, value: string) => setFormData((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setIsLoading(true);
    try {
      const { confirmPassword: _, ...userData } = formData;
      await api.post("/auth/signup", { ...userData, matricule: userData.matricule.trim() });

      navigate("/auth/police/login", {
        state: {
          notice: "Demande envoyée. Vous pourrez vous connecter dès qu'un administrateur aura validé votre compte.",
        },
      });
    } catch (error) {
      setError(getApiErrorMessage(error, "La demande n'a pas pu être envoyée. Vérifiez vos informations."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PoliceLayout
      title="Demander un compte"
      subtitle="Un administrateur validera votre accès avant la première connexion."
      imageSide="left"
    >
      <form onSubmit={handleSubmit} className="mt-7">
        <div className="grid gap-4 lg:grid-cols-2">
          {textFields.map(({ name, label, type = "text", autoComplete }) => (
            <div key={name}>
              <label htmlFor={name} className={labelClass}>
                {label}
              </label>
              <input
                id={name}
                type={type}
                autoComplete={autoComplete}
                value={formData[name]}
                onChange={(e) => setField(name, e.target.value)}
                required
                disabled={isLoading}
                className={policeInputClass}
              />
            </div>
          ))}

          <div className="lg:col-span-2">
            <label htmlFor="justification" className={labelClass}>
              Pourquoi avez-vous besoin de cet accès ?
            </label>
            <textarea
              id="justification"
              rows={2}
              value={formData.justification}
              onChange={(e) => setField("justification", e.target.value)}
              required
              disabled={isLoading}
              className={cn(policeInputClass, "block h-auto resize-none rounded-3xl py-3")}
            />
          </div>

          <PasswordField
            id="password"
            label="Mot de passe (6 min.)"
            labelPosition="above"
            value={formData.password}
            onChange={(value) => setField("password", value)}
            autoComplete="new-password"
            disabled={isLoading}
            className={cn(policeInputClass, "pr-12")}
          />
          <PasswordField
            id="confirmPassword"
            label="Confirmer"
            labelPosition="above"
            value={formData.confirmPassword}
            onChange={(value) => setField("confirmPassword", value)}
            autoComplete="new-password"
            disabled={isLoading}
            className={cn(policeInputClass, "pr-12")}
          />
        </div>

        {/* Près du bouton : le formulaire est long, un message en haut serait hors de l'écran */}
        <div className="mt-6">
          {error && <FormMessage type="error">{error}</FormMessage>}
          <button type="submit" disabled={isLoading} className={policeButtonClass}>
            {isLoading ? "Envoi en cours..." : "Envoyer la demande"}
          </button>
        </div>
      </form>

      <p className="mt-5 text-center text-sm text-neutral-600">
        Déjà un compte ?{" "}
        <Link
          to="/auth/police/login"
          className={cn("rounded font-semibold text-black underline decoration-2 underline-offset-4 hover:no-underline", focusRing)}
        >
          Se connecter
        </Link>
      </p>
    </PoliceLayout>
  );
};

export default PoliceSignup;
