import type { ReactNode } from "react";
import { ArrowLeft, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import PaperCut from "./PaperCut";
import { focusRing } from "./styles";

interface PoliceLayoutProps {
  title: string;
  subtitle: string;
  /** Côté de l'image sur grand écran (toujours en haut sur mobile) */
  imageSide?: "left" | "right";
  children: ReactNode;
}

const PoliceLayout = ({ title, subtitle, imageSide = "right", children }: PoliceLayoutProps) => {
  const onLeft = imageSide === "left";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-200 p-3 font-landing text-black antialiased sm:p-8">
      <main className="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-black/25 lg:min-h-[44rem] lg:max-w-6xl lg:rounded-[2.5rem]">
        <PaperCut
          className={cn(
            "absolute top-0 aspect-[530/720] w-full lg:w-auto",
            onLeft ? "left-0 -scale-x-100 lg:h-[44rem]" : "right-0 lg:h-full"
          )}
        />

        <div
          className={cn(
            "relative m-4 mt-48 rounded-[1.75rem] border border-white/60 bg-white/85 p-5 shadow-xl shadow-black/20 backdrop-blur-md sm:m-8 sm:mt-64 sm:p-8 lg:m-0 lg:flex lg:min-h-[44rem] lg:flex-col lg:border-0 lg:bg-transparent lg:shadow-none lg:backdrop-blur-none",
            onLeft ? "lg:ml-auto lg:w-[54%] lg:px-10 lg:py-12" : "lg:w-[44%] lg:p-12"
          )}
        >
          <div className={cn("flex items-center justify-between gap-3", !onLeft && "lg:justify-start lg:gap-8")}>
            <Link to="/" className={cn("flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight", focusRing)}>
              <Shield className="h-6 w-6 fill-black" aria-hidden="true" />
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

          <div className={cn("mt-6 w-full lg:my-auto lg:pt-8", !onLeft && "lg:max-w-[20rem]")}>
            <h1 className="text-4xl font-semibold tracking-[-0.03em]">{title}</h1>
            <p className="mt-2 text-neutral-600">{subtitle}</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PoliceLayout;
