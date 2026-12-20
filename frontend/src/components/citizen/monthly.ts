export const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** Premier jour des derniers mois, du plus ancien au mois en cours. */
export const lastMonths = (count: number) => {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1));
};

export const countByMonth = (items: { createdAt: string }[], months: Date[]) =>
  months.map(
    (month) =>
      items.filter(({ createdAt }) => {
        const date = new Date(createdAt);
        return date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear();
      }).length
  );

/** Courbe adoucie qui ne dépasse jamais les valeurs réelles. */
export const toPath = (points: [number, number][]) =>
  points.reduce((path, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const mid = (px + x) / 2;
    return `${path}C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  }, "");
