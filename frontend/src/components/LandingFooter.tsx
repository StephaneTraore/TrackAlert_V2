import { Facebook, Linkedin, MessageCircle, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import { focusRingLight } from "@/components/auth/styles";
import { cn } from "@/lib/utils";
import CitySkyline from "./CitySkyline";

// TrackAlert n'a pas encore de pages sociales : ces icônes partagent l'adresse du site
const site = encodeURIComponent(window.location.origin);
const text = encodeURIComponent("Engin volé ? Signalez-le en ligne sur TrackAlert.");

const networks = [
  { name: "WhatsApp", icon: MessageCircle, href: `https://wa.me/?text=${text}%20${site}` },
  { name: "Facebook", icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${site}` },
  { name: "LinkedIn", icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${site}` },
  { name: "X (Twitter)", icon: Twitter, href: `https://twitter.com/intent/tweet?text=${text}&url=${site}` },
];

const spaces = [
  { label: "Citoyens", to: "/auth/citizen/login" },
  { label: "Police", to: "/auth/police/login" },
  { label: "Administration", to: "/auth/admin/login" },
];

const linkClass = cn("inline-flex min-h-10 items-center rounded underline-offset-4 hover:underline", focusRingLight, "focus-visible:outline-white");

const LandingFooter = () => (
  <footer className="pt-6 text-black">
    <CitySkyline className="block h-40 w-full sm:h-52 lg:h-auto" />

    <div className="-mt-px flex flex-col items-center bg-black px-5 pb-8 pt-8 text-center text-white">
      <ul className="flex gap-3">
        {networks.map(({ name, icon: Icon, href }) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Partager TrackAlert sur ${name}`}
              title={`Partager sur ${name}`}
              className={cn("grid h-12 w-12 place-items-center rounded-full bg-white text-black hover:bg-neutral-300", focusRingLight, "focus-visible:outline-white")}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col items-center text-lg">
        <a href="tel:117" className={linkClass}>
          Urgence police : 117
        </a>
        <Link to="/auth/citizen/login" className={linkClass}>
          Signaler un vol en ligne
        </Link>
      </div>

      <nav aria-label="Espaces" className="mt-4">
        <ul className="flex flex-wrap justify-center divide-x divide-white/60">
          {spaces.map(({ label, to }) => (
            <li key={to} className="my-2 flex h-5 items-center px-2 sm:px-4">
              <Link to={to} className={linkClass}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-10 text-sm">© {new Date().getFullYear()} TrackAlert. Par les Guinéens, pour les Guinéens.</p>
    </div>
  </footer>
);

export default LandingFooter;
