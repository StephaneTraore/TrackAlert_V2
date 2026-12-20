import { useRef, useState, type ReactNode } from "react";
import { Camera } from "lucide-react";
import FormMessage from "@/components/auth/FormMessage";
import { focusRing } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import { resizePhoto } from "@/utils/resizePhoto";
import { getInitials } from "./reports";
import { cardClass } from "./styles";

interface IdentityCardProps {
  name: string;
  photoURL?: string;
  onSavePhoto: (photoURL: string) => Promise<unknown>;
  /** Lignes affichées sous le nom. */
  children: ReactNode;
}

/** Photo modifiable, nom et coordonnées. */
const IdentityCard = ({ name, photoURL, onSavePhoto, children }: IdentityCardProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const photo = await resizePhoto(file).catch(() => {
        throw new Error("Cette image ne peut pas être lue. Choisissez une photo JPG ou PNG.");
      });
      await onSavePhoto(photo).catch(() => {
        throw new Error("La photo n'a pas été enregistrée. Réessayez dans quelques minutes.");
      });
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className={cardClass}>
      {error && <FormMessage type="error">{error}</FormMessage>}
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          {photoURL ? (
            <img src={photoURL} alt="Votre photo de profil" referrerPolicy="no-referrer" className="h-full w-full rounded-full object-cover" />
          ) : (
            <div aria-hidden="true" className="flex h-full w-full items-center justify-center rounded-full bg-neutral-200 text-2xl font-semibold">
              {getInitials(name)}
            </div>
          )}
          <button
            type="button"
            aria-label={isUploading ? "Enregistrement de la photo" : "Changer ma photo"}
            disabled={isUploading}
            onClick={() => input.current?.click()}
            className={cn(
              "absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white bg-neutral-800 text-white hover:bg-black",
              isUploading && "animate-pulse",
              focusRing
            )}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
          </button>
          <input ref={input} type="file" accept="image/*" aria-label="Photo de profil" onChange={handlePhoto} className="hidden" />
        </div>
        <div className="min-w-0">
          <h2 className="break-words text-xl font-semibold leading-tight">{name}</h2>
          <div className="mt-1 break-words text-sm text-neutral-600">{children}</div>
        </div>
      </div>
    </section>
  );
};

export default IdentityCard;
