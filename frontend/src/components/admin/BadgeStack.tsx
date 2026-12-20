import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { getName, type PoliceAccount } from "./accounts";

const layers = [
  "bottom-2 left-2 bg-neutral-900 text-white",
  "bottom-14 left-5 bg-neutral-500 text-white",
  "bottom-[6.5rem] left-8 bg-white/60 backdrop-blur-sm",
];

/** Cartes de police empilées : les premières demandes en attente. */
const BadgeStack = ({ accounts }: { accounts: PoliceAccount[] }) => (
  <div aria-hidden="true" className="relative h-56 overflow-hidden rounded-2xl bg-neutral-200">
    <div className="absolute left-1/2 top-1/2 h-52 w-60 -translate-x-1/2 -translate-y-1/2">
      {[2, 1, 0].map((i) => {
        const account = accounts[i];
        return (
          <div
            key={i}
            className={cn(
              "absolute flex h-28 w-48 flex-col justify-between rounded-xl p-3 shadow-lg shadow-black/20 [transform:rotate(14deg)_skewX(-18deg)]",
              layers[i]
            )}
          >
            <span className="flex items-center justify-between text-xs font-semibold">
              Police
              <Shield className="h-4 w-4 fill-current" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{account ? getName(account) : "TrackAlert"}</span>
              <span className="block truncate text-xs">{account?.matricule ?? "Matricule"}</span>
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

export default BadgeStack;
