/** Liste « libellé : valeur » d'un dossier. */
const Details = ({ items }: { items: [string, string | undefined][] }) => (
  <dl className="space-y-2.5 text-sm">
    {items.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-4">
        <dt className="text-neutral-600">{label}</dt>
        <dd className="min-w-0 break-words text-right font-medium">{value || "Non précisé"}</dd>
      </div>
    ))}
  </dl>
);

export default Details;
