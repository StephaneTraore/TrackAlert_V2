import { useState } from "react";
import { cn } from "@/lib/utils";
import { cardClass } from "./styles";

const steps = [
  { id: "plainte", label: "Porter plainte au commissariat" },
  { id: "papiers", label: "Réunir les papiers et les photos" },
  { id: "assurance", label: "Prévenir mon assurance" },
];

const read = (key: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
};

/** Liste personnelle, gardée sur cet appareil uniquement. */
const Checklist = ({ userId, hasReport }: { userId: string; hasReport: boolean }) => {
  const key = `trackalert-demarches-${userId}`;
  const [done, setDone] = useState(() => read(key));

  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((d) => d !== id) : [...done, id];
    setDone(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const items = [{ id: "signaler", label: "Signaler le vol sur TrackAlert" }, ...steps];
  const isDone = (id: string) => (id === "signaler" ? hasReport : done.includes(id));

  return (
    <section className={cardClass}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Après un vol</h2>
        <span className="text-sm text-neutral-600">
          {items.filter(({ id }) => isDone(id)).length} sur {items.length}
        </span>
      </div>
      {items.map(({ id, label }) => (
        <label key={id} className={cn("flex min-h-11 items-center gap-3 text-sm", id !== "signaler" && "cursor-pointer")}>
          <input
            type="checkbox"
            checked={isDone(id)}
            disabled={id === "signaler"}
            onChange={() => toggle(id)}
            className="h-5 w-5 shrink-0 accent-neutral-800"
          />
          <span className={cn(isDone(id) && "text-neutral-500 line-through")}>{label}</span>
        </label>
      ))}
    </section>
  );
};

export default Checklist;
