import type { ReactNode } from "react";
import { ArrowLeft, Check, Filter, Search, Shield, X } from "lucide-react";
import { Link } from "react-router-dom";
import routeImg from "@/assets/login/admin-route.webp";
import { cn } from "@/lib/utils";
import { focusRing, focusRingLight } from "./styles";

const tasks = [
  { icon: Check, label: "Valider" },
  { icon: X, label: "Refuser" },
  { icon: Search, label: "Rechercher" },
  { icon: Filter, label: "Filtrer" },
];

/** Arrondit l'angle de la photo contre une découpe blanche. */
const Corner = ({ side, className }: { side: "left" | "right"; className: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      "absolute h-6 w-6",
      side === "left"
        ? "bg-[radial-gradient(circle_at_100%_100%,transparent_23.5px,white_24px)]"
        : "bg-[radial-gradient(circle_at_0_100%,transparent_23.5px,white_24px)]",
      className
    )}
  />
);

interface AdminLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const AdminLayout = ({ title, subtitle, children }: AdminLayoutProps) => (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night p-3 font-landing text-ink antialiased sm:p-8">
    <img
      src={routeImg}
      alt=""
      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-sm"
    />

    <main className="relative grid w-full max-w-md rounded-[2rem] bg-white p-3 shadow-2xl shadow-black/40 lg:min-h-[44rem] lg:max-w-6xl lg:grid-cols-[41fr_59fr] lg:p-4">
      <section className="flex flex-col px-3 pb-5 pt-6 sm:px-6 lg:px-9 lg:py-7">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className={cn("flex items-center gap-2 rounded-md text-xl font-semibold tracking-tight", focusRing)}>
            <Shield className="h-7 w-7 fill-ink" aria-hidden="true" />
            TrackAlert
          </Link>
          <Link
            to="/"
            className={cn("flex min-h-11 items-center gap-2 rounded-md text-sm font-medium hover:underline", focusRing)}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Accueil
          </Link>
        </div>

        <div className="my-auto w-full pt-7 lg:py-8">
          <h1 className="text-3xl font-semibold leading-tight tracking-[-0.03em]">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">{subtitle}</p>
          {children}
        </div>
      </section>

      <section
        aria-label="Rôle de l'administration"
        className="relative order-first flex min-h-[13rem] flex-col justify-end overflow-hidden rounded-3xl rounded-tl-none bg-night p-5 text-center text-white lg:order-last lg:rounded-tr-none lg:p-6"
      >
        <img src={routeImg} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-night/30 via-night/60 to-night/95 lg:via-night/25 lg:to-night/95" aria-hidden="true" />

        {/* Découpe en haut à gauche */}
        <span className="absolute left-0 top-0 h-9 w-9 rounded-br-2xl bg-white" aria-hidden="true" />
        <Corner side="left" className="left-9 top-0" />
        <Corner side="left" className="left-0 top-9" />

        {/* Découpe en haut à droite, avec le raccourci vers l'espace police */}
        <div className="absolute right-0 top-0 hidden rounded-bl-3xl bg-white pb-3 pl-3 lg:block">
          <Corner side="right" className="-left-6 top-0" />
          <Corner side="right" className="-bottom-6 right-0" />
          <div className="w-52 overflow-hidden rounded-3xl bg-mist text-left text-ink">
            <div className="p-5 pb-4">
              <p className="text-lg font-semibold tracking-tight">Policier ?</p>
              <p className="mt-1 text-sm leading-snug text-ink/75">Connectez-vous avec votre matricule.</p>
            </div>
            <Link
              to="/auth/police/login"
              className="ml-auto flex h-12 w-40 items-center justify-center rounded-tl-3xl bg-black text-sm font-semibold text-white hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            >
              Espace police
            </Link>
          </div>
        </div>

        <div className="relative">
          <p className="text-2xl font-semibold tracking-tight lg:text-3xl">Un accès vérifié pour chaque agent</p>
          <p className="mx-auto mt-2 hidden max-w-md text-sm leading-relaxed text-white/90 lg:block">
            Contrôlez les demandes de compte de la police avant d'ouvrir l'accès aux signalements.
          </p>
          <ul className="mt-5 hidden flex-wrap justify-center gap-2 lg:flex">
            {tasks.map((task) => (
              <li
                key={task.label}
                className="flex items-center gap-2 rounded-full border border-white/80 bg-night/30 py-1 pl-1 pr-4 text-sm"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-black">
                  <task.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {task.label}
              </li>
            ))}
          </ul>
          <Link
            to="/auth/police/login"
            className={cn("mt-2 inline-flex min-h-11 items-center rounded text-sm font-semibold underline underline-offset-4 lg:hidden", focusRingLight)}
          >
            Policier ? Espace police
          </Link>
        </div>
      </section>
    </main>
  </div>
);

export default AdminLayout;
