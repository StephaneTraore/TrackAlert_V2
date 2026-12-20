import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/auth/AuthLayout";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import { focusRing, inputClass } from "@/components/auth/styles";
import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";
import { login } from "@/utils/auth";
import { FirebaseError } from "firebase/app";

const CitizenSignup = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const validatePassword = (password: string) => {
    if (password.length < 6) {
      return "Le mot de passe doit contenir au moins 6 caractères";
    }
    return null;
  };

  const getFirebaseErrorMessage = (error: FirebaseError) => {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return "Cette adresse email est déjà utilisée";
      case 'auth/invalid-email':
        return "L'adresse email n'est pas valide";
      case 'auth/operation-not-allowed':
        return "La création de compte est temporairement désactivée";
      case 'auth/weak-password':
        return "Le mot de passe est trop faible. Il doit contenir au moins 6 caractères";
      default:
        return error.message;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (!formData.acceptTerms) {
      setError("Vous devez accepter les conditions d'utilisation");
      return;
    }

    setIsLoading(true);

    try {
      console.log('Début de la création du compte...');
      console.log('Email:', formData.email);
      
      // Créer l'utilisateur dans Firebase
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      console.log('Utilisateur créé dans Firebase:', userCredential.user.uid);

      // Le serveur lit le nom dans le token Firebase : l'enregistrer avant de demander le token
      await updateProfile(userCredential.user, {
        displayName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
      });

      // Envoyer l'email de vérification
      await sendEmailVerification(userCredential.user);
      console.log('Email de vérification envoyé');

      // Obtenir un token à jour, qui contient le nom
      const idToken = await userCredential.user.getIdToken(true);
      console.log('Token obtenu');

      // Créer l'utilisateur dans la base de données immédiatement
      await login(idToken, 'citizen');
      console.log('Utilisateur créé dans la base de données');

      navigate("/auth/citizen/login", {
        state: {
          notice: "Compte créé. Ouvrez l'email de confirmation que nous venons de vous envoyer, puis connectez-vous.",
        },
      });
    } catch (error) {
      console.error('Erreur détaillée:', error);
      const errorMessage = error instanceof FirebaseError 
        ? getFirebaseErrorMessage(error)
        : "Une erreur s'est produite lors de la création du compte";
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bienvenue"
      subtitle="Créez votre compte citoyen pour signaler un vol."
      action={{ to: "/auth/citizen/login", label: "Se connecter" }}
      photos="voiture"
      photoSide="right"
    >
      <form onSubmit={handleSubmit} className="mt-7">
        {error && <FormMessage type="error">{error}</FormMessage>}

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="firstName" className="sr-only">
                Prénom
              </label>
              <input
                id="firstName"
                autoComplete="given-name"
                value={formData.firstName}
                onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                placeholder="Prénom"
                required
                disabled={isLoading}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="sr-only">
                Nom
              </label>
              <input
                id="lastName"
                autoComplete="family-name"
                value={formData.lastName}
                onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                placeholder="Nom"
                required
                disabled={isLoading}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="Email"
              required
              disabled={isLoading}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="phone" className="sr-only">
              Téléphone
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="Téléphone"
              required
              disabled={isLoading}
              className={inputClass}
            />
          </div>
          <PasswordField
            id="password"
            label="Mot de passe (6 caractères min.)"
            value={formData.password}
            onChange={(value) => setFormData((prev) => ({ ...prev, password: value }))}
            autoComplete="new-password"
            disabled={isLoading}
          />
          <PasswordField
            id="confirmPassword"
            label="Confirmer le mot de passe"
            value={formData.confirmPassword}
            onChange={(value) => setFormData((prev) => ({ ...prev, confirmPassword: value }))}
            autoComplete="new-password"
            disabled={isLoading}
          />
        </div>

        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            id="terms"
            type="checkbox"
            checked={formData.acceptTerms}
            onChange={(e) => setFormData((prev) => ({ ...prev, acceptTerms: e.target.checked }))}
            disabled={isLoading}
            className={`h-5 w-5 shrink-0 accent-ink ${focusRing}`}
          />
          J'accepte les conditions d'utilisation
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className={`mt-3 h-14 w-full rounded-full bg-black text-base font-semibold text-white shadow-lg shadow-black/25 hover:bg-neutral-700 disabled:opacity-60 ${focusRing}`}
        >
          {isLoading ? "Création du compte..." : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/75">
        Déjà un compte ?{" "}
        <Link
          to="/auth/citizen/login"
          className={`rounded font-semibold text-ink underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink ${focusRing}`}
        >
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
};

export default CitizenSignup;
