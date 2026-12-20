import type { SVGProps } from "react";

/** Moto, dans le style des icônes lucide (absente de la version installée). */
const MotoIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="5" cy="16.5" r="3" />
    <circle cx="19" cy="16.5" r="3" />
    <path d="M8 16.5h4.5l3.5-6H9.5L7 8H3" />
    <path d="M13 5h2.5L19 16.5" />
  </svg>
);

export default MotoIcon;
