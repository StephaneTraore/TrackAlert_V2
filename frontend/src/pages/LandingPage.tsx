import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Bike,
  Camera,
  Car,
  Hash,
  MapPin,
  Menu,
  Palette,
  Shield,
  Tag,
  Truck,
  User,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import LandingFooter from "@/components/LandingFooter";
import { cn } from "@/lib/utils";
import type { VehicleType } from "@/types/report";
import heroImg from "@/assets/landing/hero.webp";
import villeImg from "@/assets/landing/ville.webp";
import motoImg from "@/assets/landing/moto.webp";
import scooterImg from "@/assets/landing/scooter.webp";
import veloImg from "@/assets/landing/velo.webp";
import voitureImg from "@/assets/landing/voiture.webp";
import camionImg from "@/assets/landing/camion.webp";
import routeImg from "@/assets/landing/route.webp";

const REPORT_PATH = "/auth/citizen/login";

// Mêmes catégories que le formulaire de signalement (ReportForm)
type Category = Extract<VehicleType, "motorcycle" | "bicycle" | "car" | "other">;

const filters: { value: Category | "all"; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "motorcycle", label: "Motos et scooters" },
  { value: "bicycle", label: "Vélos" },
  { value: "car", label: "Voitures" },
  { value: "other", label: "Autres engins" },
];

interface Detail {
  icon: LucideIcon;
  title: string;
  hint: string;
}

interface Vehicle {
  name: string;
  category: Category;
  tag: string;
  icon: LucideIcon;
  image: string;
  description: string;
  details: [Detail, Detail];
  highlighted?: boolean;
}

const vehicles: Vehicle[] = [
  {
    name: "Moto",
    category: "motorcycle",
    tag: "Deux-roues",
    icon: Zap,
    image: motoImg,
    description: "Moto personnelle ou moto-taxi, immatriculée ou non.",
    details: [
      { icon: Hash, title: "Plaque", hint: "Si elle existe" },
      { icon: Tag, title: "Marque", hint: "Et modèle" },
    ],
  },
  {
    name: "Scooter",
    category: "motorcycle",
    tag: "Deux-roues",
    icon: Zap,
    image: scooterImg,
    description: "Une couleur ou un accessoire suffit souvent à le reconnaître.",
    details: [
      { icon: Palette, title: "Couleur", hint: "Et accessoires" },
      { icon: Camera, title: "Photo", hint: "Même ancienne" },
    ],
  },
  {
    name: "Vélo",
    category: "bicycle",
    tag: "Vélo",
    icon: Bike,
    image: veloImg,
    description: "Sans plaque, ce sont les détails visibles qui comptent.",
    details: [
      { icon: Camera, title: "Photo", hint: "Vue de côté" },
      { icon: Palette, title: "Couleur", hint: "Cadre et selle" },
    ],
  },
  {
    name: "Voiture",
    category: "car",
    tag: "Voiture",
    icon: Car,
    image: voitureImg,
    description: "Véhicule particulier, taxi ou voiture de service.",
    details: [
      { icon: Hash, title: "Plaque", hint: "Numéro complet" },
      { icon: MapPin, title: "Lieu du vol", hint: "Position GPS" },
    ],
  },
  {
    name: "Camion, tricycle et autres",
    category: "other",
    tag: "Autre engin",
    icon: Truck,
    image: camionImg,
    description: "Tout ce qui roule peut être signalé, même hors catégorie.",
    details: [
      { icon: Tag, title: "Description", hint: "Type et usage" },
      { icon: MapPin, title: "Lieu du vol", hint: "Position GPS" },
    ],
    highlighted: true,
  },
];

const steps = [
  {
    title: "Décrivez l'engin",
    text: "Type, marque, couleur, plaque et photo si vous en avez une.",
  },
  {
    title: "Indiquez le lieu du vol",
    text: "Utilisez votre position GPS ou saisissez l'adresse vous-même.",
  },
  {
    title: "Suivez votre dossier",
    text: "Vous recevez un numéro de dossier et consultez son statut en ligne.",
  },
];

const navLinks = [
  { href: "#engins", label: "Engins" },
  { href: "#etapes", label: "Comment ça marche" },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const Logo = () => (
  <Link to="/" className={cn("flex items-center gap-2 rounded-md text-lg font-semibold sm:text-xl tracking-tight", focusRing)}>
    <Shield className="hidden h-6 w-6 fill-ink min-[390px]:block" aria-hidden="true" />
    TrackAlert
  </Link>
);

const VehicleCard = ({ vehicle }: { vehicle: Vehicle }) => (
  <Link
    to={REPORT_PATH}
    aria-label={`Signaler un vol : ${vehicle.name}`}
    className={cn(
      "group flex flex-col overflow-hidden rounded-2xl ring-1 ring-ink/5",
      vehicle.highlighted ? "bg-neutral-200" : "bg-white",
      focusRing
    )}
  >
    <div className="relative aspect-[16/9] overflow-hidden">
      <img src={vehicle.image} alt="" loading="lazy" className="h-full w-full object-cover" />
      <span className="absolute left-3 top-3 flex items-center gap-2 rounded-xl bg-white py-1.5 pl-1.5 pr-3 text-xs">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-neutral-200">
          <vehicle.icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        {vehicle.tag}
      </span>
      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white transition-colors group-hover:bg-black group-hover:text-white">
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </div>
    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-lg font-semibold tracking-tight">{vehicle.name}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink/70">{vehicle.description}</p>
      <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
        {vehicle.details.map((detail) => (
          <div key={detail.title} className="flex items-center gap-2.5">
            <span
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                vehicle.highlighted ? "bg-white/60" : "bg-mist"
              )}
            >
              <detail.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm leading-tight">
              <span className="block font-medium">{detail.title}</span>
              <span className="text-xs text-ink/70">{detail.hint}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  </Link>
);

const LandingPage = () => {
  const [filter, setFilter] = useState<Category | "all">("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const visibleVehicles = vehicles.filter((v) => filter === "all" || v.category === filter);

  return (
    <div className="min-h-screen bg-mist font-landing text-ink antialiased">
      <div className="overflow-hidden">
        {/* Découpe de la photo du hero : laisse la place au menu en haut à gauche */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <clipPath id="hero-shape" clipPathUnits="objectBoundingBox">
            <path d="M0.505,0 C0.46,0.04 0.46,0.145 0.36,0.145 L0.15,0.145 C0.05,0.145 0,0.21 0,0.34 L0,0.78 C0,0.92 0.06,1 0.17,1 L1,1 L1,0 Z" />
          </clipPath>
        </svg>

        <div className="relative bg-white lg:min-h-[max(40rem,47vw)]">
          <header className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-[4.5vw]">
            <div className="flex items-center gap-8 xl:gap-14">
              <Logo />
              <nav aria-label="Navigation principale" className="hidden items-center gap-1 text-sm lg:flex">
                <a href="#accueil" className={cn("rounded-full bg-black px-4 py-1.5 font-medium text-white", focusRing)}>
                  Accueil
                </a>
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className={cn("rounded-full px-3 py-1.5 hover:bg-mist xl:px-4", focusRing)}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-3">
              <Link
                to={REPORT_PATH}
                aria-label="Se connecter à l'espace citoyen"
                className={cn("hidden h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-night bg-white hover:bg-black hover:text-white min-[360px]:grid sm:h-12 sm:w-12", focusRing)}
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to={REPORT_PATH}
                className={cn(
                  "flex h-11 items-center whitespace-nowrap rounded-full bg-white px-3.5 text-xs font-semibold text-black shadow-lg shadow-night/25 hover:bg-black hover:text-white sm:h-12 sm:px-6 sm:text-base",
                  focusRing
                )}
              >
                Signaler un vol
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="menu-mobile"
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-night bg-white sm:h-12 sm:w-12 lg:hidden", focusRing)}
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {menuOpen && (
            <nav
              id="menu-mobile"
              aria-label="Navigation mobile"
              className="absolute inset-x-5 top-20 z-30 flex flex-col rounded-2xl bg-white p-3 shadow-xl ring-1 ring-ink/10 lg:hidden"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn("rounded-xl px-4 py-3 hover:bg-mist", focusRing)}
                >
                  {link.label}
                </a>
              ))}
              <Link to="/auth/police/login" className={cn("rounded-xl px-4 py-3 hover:bg-mist", focusRing)}>
                Espace police
              </Link>
              <Link
                to={REPORT_PATH}
                className={cn("mt-2 rounded-xl bg-white shadow-md shadow-black/25 px-4 py-3 text-center font-semibold text-black hover:bg-black hover:text-white", focusRing)}
              >
                Signaler un vol
              </Link>
            </nav>
          )}

          <main id="accueil">
            <div className="relative z-10 px-5 pb-10 pt-6 sm:px-8 lg:w-[38%] lg:pb-14 lg:pl-[4.5vw] lg:pr-6 lg:pt-[2.2vw]">
              <h1 className="text-[clamp(2.75rem,12vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.04em] lg:text-[clamp(3rem,5vw,6rem)]">
                Engin volé&nbsp;?
                <br />
                Donnez
                <br />
                l'alerte
                <br />
                <span className="relative inline-block">
                  aussitôt
                  <svg
                    viewBox="0 0 300 30"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-[0.16em] left-[28%] w-full"
                  >
                    <path
                      d="M4 24 C90 10 190 5 296 4 C220 9 150 15 110 25"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-sm leading-relaxed text-ink/70">
                Moto, vélo, voiture ou camion&nbsp;: déclarez le vol en ligne. Votre signalement est transmis aux
                forces de l'ordre avec le lieu exact.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-4 xl:gap-x-6">
                <Link
                  to={REPORT_PATH}
                  className={cn(
                    "flex h-14 items-center whitespace-nowrap rounded-full bg-white px-7 text-base font-semibold text-black shadow-lg shadow-black/25 hover:bg-black hover:text-white",
                    focusRing
                  )}
                >
                  Signaler un vol
                </Link>
                <a href="#etapes" className={cn("group flex items-center gap-3 rounded-full text-base font-medium", focusRing)}>
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-ink group-hover:bg-ink group-hover:text-white">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="leading-snug">
                    Comment
                    <br />
                    ça marche
                  </span>
                </a>
              </div>
            </div>

            <div className="relative mx-5 mb-8 h-[30rem] sm:mx-8 lg:absolute lg:inset-y-0 lg:right-0 lg:m-0 lg:h-auto lg:w-[62.5%]">
              <div className="absolute inset-0 overflow-hidden rounded-[2rem] lg:rounded-none lg:[clip-path:url(#hero-shape)]">
                <img
                  src={heroImg}
                  alt="Motocycliste souriant, assis sur sa moto, téléphone à la main"
                  className="h-full w-full object-cover object-[50%_42%]"
                />
                <svg
                  viewBox="0 0 600 450"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                >
                  <motion.ellipse
                    cx="270"
                    cy="225"
                    rx="265"
                    ry="175"
                    transform="rotate(-18 270 225)"
                    stroke="white"
                    strokeWidth="1.5"
                    initial={reduceMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, ease: "easeInOut" }}
                  />
                </svg>
              </div>

              <Link
                to="/auth/police/login"
                className={cn(
                  "absolute right-4 top-4 w-52 rounded-2xl bg-white/90 p-4 backdrop-blur hover:bg-white lg:right-[7.2%] lg:top-[21%] xl:w-56",
                  focusRing
                )}
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-black text-white">
                    <Shield className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1 text-sm font-medium leading-tight">Espace police</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="mt-2.5 block text-xs leading-relaxed text-ink/70">
                  Consultez et traitez les signalements reçus.
                </span>
              </Link>

              <div className="absolute bottom-5 left-4 right-4 flex items-center sm:left-auto sm:right-6 lg:bottom-[7%] lg:right-[7.2%]">
                <img
                  src={villeImg}
                  alt=""
                  className="relative z-10 h-24 w-32 shrink-0 rounded-2xl object-cover ring-2 ring-white/80 xl:h-32 xl:w-44"
                />
                <p className="-ml-4 flex items-center gap-3 rounded-r-2xl bg-white/90 py-3 pl-8 pr-5 text-xs leading-relaxed backdrop-blur">
                  <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    Le lieu du vol est
                    <br />
                    placé sur la carte
                  </span>
                </p>
              </div>
            </div>
          </main>
        </div>

        <section id="engins" className="scroll-mt-4 px-5 pt-12 sm:px-8 lg:px-[4vw] lg:pt-16">
          <div
            role="group"
            aria-label="Filtrer par type d'engin"
            className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 sm:mx-0 sm:w-fit sm:max-w-full sm:rounded-full sm:bg-ink/5 sm:p-0"
          >
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "h-11 shrink-0 rounded-full px-5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-neutral-500",
                  filter === f.value ? "bg-night text-white" : "text-ink/75 hover:text-ink"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="py-2 sm:pr-6">
              <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] xl:text-[2.6rem]">
                Chaque engin a ses signes distinctifs
              </h2>
              <p className="mt-5 max-w-sm leading-relaxed text-ink/70">
                Choisissez le vôtre et préparez les informations utiles. Plus la description est précise, plus il est
                facile à reconnaître.
              </p>
            </div>
            {visibleVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.name} vehicle={vehicle} />
            ))}
          </div>
        </section>

        <section id="etapes" className="scroll-mt-4 px-5 pt-16 sm:px-8 lg:px-[4vw] lg:pt-24">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] xl:text-[2.6rem]">Comment ça marche</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-4">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 md:pr-6">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black font-semibold text-white"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink/70">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-5 pb-6 pt-16 sm:px-8 lg:px-[4vw] lg:pt-20">
          <div className="relative overflow-hidden rounded-3xl bg-white">
            <img
              src={routeImg}
              alt=""
              loading="lazy"
              className="h-56 w-full object-cover object-[50%_42%] md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[68%]"
            />
            <div
              className="absolute inset-y-0 left-[32%] hidden w-[36%] bg-gradient-to-r from-white to-transparent md:block"
              aria-hidden="true"
            />
            <div className="relative p-6 sm:p-10 md:w-1/2 lg:py-14">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] xl:text-[2.6rem]">
                On vous a volé un engin&nbsp;?
              </h2>
              <p className="mt-4 max-w-sm leading-relaxed text-ink/75">
                Créez votre compte citoyen et envoyez votre signalement aux forces de l'ordre.
              </p>
              <Link
                to="/auth/citizen/signup"
                className={cn(
                  "mt-7 inline-flex h-14 items-center gap-3 rounded-full bg-black px-7 text-base font-semibold text-white hover:bg-neutral-700",
                  focusRing
                )}
              >
                Créer mon compte
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <LandingFooter />
    </div>
  );
};

export default LandingPage;
