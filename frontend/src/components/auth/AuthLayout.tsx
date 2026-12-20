import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Camera, Hash, Phone, Shield } from "lucide-react";
import nuitImg from "@/assets/login/nuit.webp";
import crepusculeImg from "@/assets/login/crepuscule.webp";
import routeImg from "@/assets/landing/route.webp";
import voitureVilleImg from "@/assets/login/voiture-ville.webp";
import voitureNuitImg from "@/assets/login/voiture-nuit.webp";
import voitureRouteImg from "@/assets/login/voiture-route.webp";
import { cn } from "@/lib/utils";
import { focusRing, focusRingLight } from "./styles";

const tips = [
  {
    icon: Hash,
    title: "Notez votre plaque",
    text: "Gardez le numéro dans votre téléphone.",
  },
  {
    icon: Camera,
    title: "Photographiez votre engin",
    text: "Une photo aide à le reconnaître.",
  },
  {
    icon: Phone,
    title: "Vol en cours ?",
    text: "Appelez d'abord le 117.",
  },
];

// Une photo par conseil, dans le même ordre que `tips`
const photoSets = {
  moto: [
    { image: nuitImg, position: "object-[42%_50%]" },
    { image: crepusculeImg, position: "object-[35%_50%]" },
    { image: routeImg, position: "object-[42%_50%]" },
  ],
  voiture: [
    { image: voitureVilleImg, position: "object-[50%_50%]" },
    { image: voitureNuitImg, position: "object-[50%_50%]" },
    { image: voitureRouteImg, position: "object-[50%_50%]" },
  ],
};

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  /** Bouton en haut du panneau photo */
  action: { to: string; label: string };
  photos?: keyof typeof photoSets;
  /** Côté de la photo sur grand écran (toujours en haut sur mobile) */
  photoSide?: "left" | "right";
  children: ReactNode;
}

const AuthLayout = ({ title, subtitle, action, photos = "moto", photoSide = "left", children }: AuthLayoutProps) => {
  const [tipIndex, setTipIndex] = useState(0);
  const tip = tips[tipIndex];
  const photo = photoSets[photos][tipIndex];
  const onRight = photoSide === "right";
  const changeTip = (step: number) => setTipIndex((i) => (i + step + tips.length) % tips.length);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-200 p-3 font-landing text-ink antialiased sm:p-8">
      {/* Fond en diagonale, dans la même image que le panneau */}
      <div
        className={cn(
          "absolute inset-0 bg-night",
          onRight
            ? "[clip-path:polygon(33.5%_0,100%_0,100%_100%,40%_100%)]"
            : "[clip-path:polygon(0_0,66.5%_0,60%_100%,0_100%)]"
        )}
        aria-hidden="true"
      >
        <img src={photo.image} alt="" className="h-full w-full scale-110 object-cover opacity-60" />
      </div>

      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id="login-panel" clipPathUnits="objectBoundingBox">
          <path d="M0.07,0 L0.93,0 Q1.003,0 0.998,0.055 L0.932,0.945 Q0.928,1 0.86,1 L0.07,1 Q0,1 0,0.945 L0,0.055 Q0,0 0.07,0 Z" />
        </clipPath>
        <clipPath id="login-panel-right" clipPathUnits="objectBoundingBox">
          <path d="M0.93,0 L0.07,0 Q-0.003,0 0.002,0.055 L0.068,0.945 Q0.072,1 0.14,1 L0.93,1 Q1,1 1,0.945 L1,0.055 Q1,0 0.93,0 Z" />
        </clipPath>
      </svg>

      <main
        className={cn(
          "relative grid w-full max-w-6xl rounded-[2rem] bg-white p-2.5 shadow-2xl shadow-night/30 lg:min-h-[44rem] lg:rounded-[2.75rem] lg:p-3",
          onRight ? "lg:grid-cols-[46fr_54fr]" : "lg:grid-cols-[54fr_46fr]"
        )}
      >
        <section
          aria-label="Conseils contre le vol"
          className={cn(
            "relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-night p-5 text-white sm:p-8 lg:rounded-none lg:py-9",
            onRight
              ? "lg:order-last lg:pl-12 lg:pr-11 lg:[clip-path:url(#login-panel-right)]"
              : "lg:pl-11 lg:pr-12 lg:[clip-path:url(#login-panel)]"
          )}
        >
          <img src={photo.image} alt="" className={cn("absolute inset-0 h-full w-full object-cover", photo.position)} />
          <div
            className="absolute inset-0 bg-gradient-to-b from-night/70 via-transparent to-night/90"
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-3 text-sm font-medium">
            <Link to="/" className={`flex min-h-11 items-center gap-2 rounded-full hover:underline ${focusRingLight}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Accueil
            </Link>
            <Link
              to={action.to}
              className={`flex h-11 items-center whitespace-nowrap rounded-full border-2 border-white px-4 sm:px-5 hover:bg-white hover:text-black ${focusRingLight}`}
            >
              {action.label}
            </Link>
          </div>

          <div className={cn("relative flex items-center justify-between gap-4", onRight ? "lg:pl-6" : "lg:pr-6")}>
            <div className="flex items-center gap-3" aria-live="polite">
              <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-black sm:grid">
                <tip.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="leading-snug">
                <span className="block font-semibold sm:text-lg">{tip.title}</span>
                <span className="text-sm text-white/85">{tip.text}</span>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => changeTip(-1)}
                aria-label="Conseil précédent"
                className={`grid h-11 w-11 place-items-center rounded-full border border-white/80 hover:bg-white hover:text-black ${focusRingLight}`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => changeTip(1)}
                aria-label="Conseil suivant"
                className={`grid h-11 w-11 place-items-center rounded-full border border-white/80 hover:bg-white hover:text-black ${focusRingLight}`}
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col px-3 py-6 sm:px-8 lg:px-10 lg:py-8">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className={`flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight ${focusRing}`}>
              <Shield className="h-6 w-6 fill-ink" aria-hidden="true" />
              TrackAlert
            </Link>
            <Link
              to="/auth/police/login"
              className={`flex h-11 items-center whitespace-nowrap rounded-full border border-ink/30 px-3.5 sm:px-5 text-sm font-medium hover:bg-mist ${focusRing}`}
            >
              Espace police
            </Link>
          </div>

          <div className="mx-auto my-auto w-full max-w-sm pt-10 lg:py-8">
            <h1 className="text-center text-5xl font-semibold tracking-[-0.04em]">{title}</h1>
            <p className="mt-3 text-center text-ink/75">{subtitle}</p>

            {children}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AuthLayout;
