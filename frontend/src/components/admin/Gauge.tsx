/** Demi-cercle rempli selon un pourcentage, avec une aiguille. */
const Gauge = ({ percent, label }: { percent: number; label: string }) => (
  <div role="img" aria-label={`${percent} % ${label}`} className="relative mx-auto mt-auto w-full max-w-[13rem] pt-4">
    <svg viewBox="0 0 200 106" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id="jauge">
          <stop stopColor="#8A8A8A" />
          <stop offset="1" stopColor="#171717" />
        </linearGradient>
      </defs>
      <path d="M22 100A78 78 0 0 1 178 100" fill="none" stroke="#E5E5E5" strokeWidth="32" />
      {percent > 0 && (
        <path
          d="M22 100A78 78 0 0 1 178 100"
          fill="none"
          stroke="url(#jauge)"
          strokeWidth="32"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
        />
      )}
      <path d="M2 100H48" stroke="#171717" strokeWidth="4" strokeLinecap="round" transform={`rotate(${percent * 1.8} 100 100)`} />
    </svg>
    <p aria-hidden="true" className="absolute inset-x-0 bottom-0 text-center text-2xl font-semibold">{percent}&nbsp;%</p>
  </div>
);

export default Gauge;
