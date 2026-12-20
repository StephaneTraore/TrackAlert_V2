import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";
import { ChevronDown } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "@/components/auth/AdminLayout";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import { adminButtonClass, focusRing, insideInputClass, insideLabelClass } from "@/components/auth/styles";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { login } from "@/utils/auth";
import { getAuthErrorMessage } from "@/utils/authError";
import { isValidPhone } from "@/utils/phone";

const grades = [
  "Commissaire Divisionnaire",
  "Commissaire",
  "Commandant",
  "Capitaine",
  "Lieutenant",
  "Major",
  "Brigadier-Chef",
  "Brigadier",
  "Gardien de la Paix",
];

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  grade: "",
  password: "",
  confirmPassword: "",
};

type FieldName = keyof typeof emptyForm;

const textFields: { name: FieldName; label: string; type?: string; autoComplete: string; wide?: boolean }[] = [
  { name: "firstName", label: "Prénom", autoComplete: "given-name" },
  { name: "lastName", label: "Nom", autoComplete: "family-name" },
  { name: "email", label: "Email professionnel", type: "email", autoComplete: "email", wide: true },
  { name: "phone", label: "Téléphone", type: "tel", autoComplete: "tel" },
];

const validate = (form: typeof emptyForm): string | null => {
  if (!form.firstName.trim() || !form.lastName.trim()) return "Indiquez votre prénom et votre nom.";
  if (!isValidPhone(form.phone)) return "Le téléphone doit contenir 9 chiffres, par exemple 620 00 00 00.";
  if (form.password.length < 6) return "Le mot de passe doit contenir au moins 6 caractères.";
  if (form.password !== form.confirmPassword) return "Les mots de passe ne correspondent pas.";
  return null;
};

const AdminSignup = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const setField = (name: FieldName, value: string) => setFormData((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate(formData);
    setError(validationError);
    if (validationError) return;

    setIsLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await updateProfile(user, { displayName: `${formData.firstName.trim()} ${formData.lastName.trim()}` });
      await sendEmailVerification(user);

      // Le serveur lit le nom dans le token : en demander un nouveau, qui contient le nom
      await login(await user.getIdToken(true), "admin");

      navigate("/auth/admin/login", {
        state: {
          notice: "Compte créé. Ouvrez l'email de confirmation que nous venons de vous envoyer, puis connectez-vous.",
        },
      });
    } catch (error) {
      setError(
        error instanceof FirebaseError
          ? getAuthErrorMessage(error)
          : "Votre compte est créé, mais le serveur n'a pas pu l'enregistrer. Confirmez votre email, puis connectez-vous."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Créez votre compte administrateur"
      subtitle="Vous devrez confirmer votre email avant la première connexion."
    >
      <form onSubmit={handleSubmit} className="mt-7">
        <div className="grid grid-cols-2 gap-3">
          {textFields.map(({ name, label, type = "text", autoComplete, wide }) => (
            <div key={name} className={cn("relative", wide && "col-span-2")}>
              <label htmlFor={name} className={insideLabelClass}>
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
                className={insideInputClass}
              />
            </div>
          ))}

          <div className="relative">
            <label htmlFor="grade" className={insideLabelClass}>
              Grade
            </label>
            <select
              id="grade"
              value={formData.grade}
              onChange={(e) => setField("grade", e.target.value)}
              required
              disabled={isLoading}
              className={cn(insideInputClass, "appearance-none truncate pr-10")}
            >
              <option value="" />
              {grades.map((grade) => (
                <option key={grade}>{grade}</option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>

          <div className="col-span-2">
            <PasswordField
              id="password"
              label="Mot de passe (6 caractères min.)"
              labelPosition="inside"
              value={formData.password}
              onChange={(value) => setField("password", value)}
              autoComplete="new-password"
              disabled={isLoading}
              className={cn(insideInputClass, "pr-12")}
            />
          </div>
          <div className="col-span-2">
            <PasswordField
              id="confirmPassword"
              label="Confirmer le mot de passe"
              labelPosition="inside"
              value={formData.confirmPassword}
              onChange={(value) => setField("confirmPassword", value)}
              autoComplete="new-password"
              disabled={isLoading}
              className={cn(insideInputClass, "pr-12")}
            />
          </div>
        </div>

        <div className="mt-5">
          {error && <FormMessage type="error">{error}</FormMessage>}
          <button type="submit" disabled={isLoading} className={adminButtonClass}>
            {isLoading ? "Création du compte..." : "Créer mon compte"}
          </button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-ink/75">
        Déjà un compte ?{" "}
        <Link
          to="/auth/admin/login"
          className={cn(
            "rounded font-semibold text-ink underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink",
            focusRing
          )}
        >
          Se connecter
        </Link>
      </p>
    </AdminLayout>
  );
};

export default AdminSignup;
