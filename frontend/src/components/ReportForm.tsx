import { useState } from "react";
import { isAxiosError } from "axios";
import { MapPin } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { getVehicle } from "@/components/citizen/reports";
import { cardClass, darkPillClass, fieldClass, outlinePillClass } from "@/components/citizen/styles";
import { cn } from "@/lib/utils";
import api from "@/utils/api";

const emptyForm = {
  vehicleType: "",
  brand: "",
  model: "",
  color: "",
  licensePlate: "",
  description: "",
  location: "",
};

type FieldName = keyof typeof emptyForm;

const vehicleTypes = [
  { value: "motorcycle", label: "Moto / Scooter" },
  { value: "bicycle", label: "Vélo" },
  { value: "car", label: "Voiture" },
  { value: "other", label: "Autre" },
];

const textFields: { name: FieldName; label: string; placeholder: string }[] = [
  { name: "brand", label: "Marque", placeholder: "Yamaha, Toyota..." },
  { name: "model", label: "Modèle", placeholder: "TMAX, Corolla..." },
  { name: "color", label: "Couleur", placeholder: "Rouge, noir..." },
  { name: "licensePlate", label: "Plaque d'immatriculation", placeholder: "Comme sur la carte grise" },
];

const geoErrors: Record<number, string> = {
  1: "Votre navigateur bloque la position. Autorisez la localisation pour ce site dans ses réglages, puis réessayez.",
  2: "Position introuvable. Activez la localisation de votre appareil, placez-vous à l'extérieur, puis réessayez.",
  3: "La recherche de position a pris trop de temps. Réessayez dans quelques secondes.",
};

interface ReportFormProps {
  onCreated: () => void;
  onFollow: () => void;
}

const ReportForm = ({ onCreated, onFollow }: ReportFormProps) => {
  const [formData, setFormData] = useState(emptyForm);
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const setField = (name: FieldName, value: string) => setFormData((prev) => ({ ...prev, [name]: value }));

  const locate = (enableHighAccuracy = false) => {
    if (!navigator.geolocation) {
      setGeoError("Votre navigateur ne sait pas donner votre position. Essayez avec un autre navigateur.");
      return;
    }
    setGeoError(null);
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setIsLocating(false);
        setError(null);
      },
      (geoFailure) => {
        // Position indisponible : une seconde tentative avec le GPS précis
        if (geoFailure.code === geoFailure.POSITION_UNAVAILABLE && !enableHighAccuracy) return locate(true);
        setGeoError(geoErrors[geoFailure.code]);
        setIsLocating(false);
      },
      { enableHighAccuracy, timeout: 30000, maximumAge: 60000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!position) {
      setError("Ajoutez la position avec le bouton « Utiliser ma position » : la police en a besoin pour la carte.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const { model, location, ...vehicle } = formData;
      const reportId = `SV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000).toString().padStart(6, "0")}`;
      const response = await api.post("/reports", {
        ...vehicle,
        vehicleModel: model,
        location: { ...position, address: location },
        reportId,
      });
      setCreatedId(response.data.reportId || reportId);
      setFormData(emptyForm);
      setPosition(null);
      window.scrollTo(0, 0);
      onCreated();
    } catch (error) {
      setError(
        isAxiosError(error) && !error.response
          ? "Le signalement n'est pas parti. Vérifiez votre connexion internet, puis réessayez."
          : "Le serveur n'a pas enregistré votre signalement. Réessayez dans quelques minutes."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdId) {
    return (
      <div role="status" className={cn(cardClass, "max-w-3xl p-6 sm:p-8")}>
        <h2 className="text-2xl font-semibold tracking-tight">Signalement envoyé</h2>
        <p className="mt-2 text-neutral-600">La police peut maintenant consulter votre dossier. Notez son numéro.</p>
        <p className="my-6 text-3xl font-semibold">{createdId}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onFollow} className={darkPillClass}>
            Suivre mon dossier
          </button>
          <button type="button" onClick={() => setCreatedId(null)} className={outlinePillClass}>
            Signaler un autre vol
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn(cardClass, "max-w-3xl space-y-7 p-5 sm:p-8")}>
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">Quel engin vous a-t-on volé ?</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {vehicleTypes.map(({ value, label }) => {
            const { icon: Icon } = getVehicle(value);
            return (
              <label
                key={value}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-neutral-400 px-2 py-4 text-center text-sm font-medium hover:border-black has-[:checked]:border-neutral-800 has-[:checked]:bg-neutral-800 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
              >
                <input
                  type="radio"
                  name="vehicleType"
                  value={value}
                  checked={formData.vehicleType === value}
                  onChange={() => setField("vehicleType", value)}
                  required
                  className="sr-only"
                />
                <Icon className="h-7 w-7" aria-hidden="true" />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {textFields.map(({ name, label, placeholder }) => (
          <div key={name}>
            <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
              {label} <span className="font-normal text-neutral-600">(facultatif)</span>
            </label>
            <input
              id={name}
              value={formData[name]}
              onChange={(e) => setField(name, e.target.value)}
              placeholder={placeholder}
              disabled={isSubmitting}
              className={fieldClass}
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
          Que s'est-il passé ?
        </label>
        <textarea
          id="description"
          rows={4}
          value={formData.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Date et heure du vol, circonstances, signes distinctifs"
          required
          disabled={isSubmitting}
          className={cn(fieldClass, "h-auto py-3")}
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold">Où le vol a-t-il eu lieu ?</h2>
        <p className="mb-3 text-sm text-neutral-600">
          Le bouton enregistre l'endroit où vous êtes maintenant. Si le vol a eu lieu ailleurs, précisez-le dans l'adresse.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => locate()} disabled={isLocating} className={outlinePillClass}>
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {isLocating ? "Recherche de la position..." : "Utiliser ma position"}
          </button>
          {position && (
            <p role="status" className="rounded-full bg-neutral-200 px-4 py-2 text-sm font-medium">
              Position enregistrée
            </p>
          )}
        </div>
        {geoError && (
          <FormMessage type="error" className="mb-0 mt-3">
            {geoError}
          </FormMessage>
        )}
        <label htmlFor="location" className="mb-1.5 mt-4 block text-sm font-medium">
          Adresse ou repère <span className="font-normal text-neutral-600">(facultatif)</span>
        </label>
        <input
          id="location"
          value={formData.location}
          onChange={(e) => setField("location", e.target.value)}
          placeholder="Quartier, rue, commerce à proximité"
          disabled={isSubmitting}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="photo" className="mb-1.5 block text-sm font-medium">
          Photo <span className="font-normal text-neutral-600">(facultatif)</span>
        </label>
        {/* TODO : la photo n'est pas encore envoyée, le serveur ne sait pas recevoir de fichier */}
        <input
          id="photo"
          type="file"
          accept="image/*"
          className={cn(
            fieldClass,
            "h-auto p-2 text-sm file:mr-3 file:min-h-9 file:rounded-full file:border-0 file:bg-neutral-200 file:px-4 file:font-medium"
          )}
        />
      </div>

      <div>
        {error && <FormMessage type="error">{error}</FormMessage>}
        <button type="submit" disabled={isSubmitting} className={cn(darkPillClass, "h-14 w-full text-base")}>
          {isSubmitting ? "Envoi en cours..." : "Envoyer le signalement"}
        </button>
      </div>
    </form>
  );
};

export default ReportForm;
