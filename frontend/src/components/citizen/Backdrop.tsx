/** Grands rubans gris flous derrière toute la page. */
const Backdrop = () => (
  <svg
    aria-hidden="true"
    className="fixed inset-0 h-full w-full"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="ribbon-a" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F4F4F4" />
        <stop offset="0.5" stopColor="#B4B4B4" />
        <stop offset="1" stopColor="#E9E9E9" />
      </linearGradient>
      <linearGradient id="ribbon-b" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FAFAFA" />
        <stop offset="0.6" stopColor="#C2C2C2" />
        <stop offset="1" stopColor="#A6A6A6" />
      </linearGradient>
      <filter id="ribbon-soft" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
    </defs>
    <rect width="1440" height="900" fill="#CFCFCF" />
    <g filter="url(#ribbon-soft)">
      <path d="M-60 640C180 420 420 760 640 520S900-40 1180-60H-60Z" fill="url(#ribbon-a)" />
      <path d="M520 960C560 640 860 700 980 420S1240 40 1500 60V960Z" fill="url(#ribbon-b)" />
      <path d="M760 960C900 760 1120 820 1230 560S1400 260 1500 240V960Z" fill="url(#ribbon-a)" />
      <path d="M-60 700C120 620 260 760 340 960H-60Z" fill="url(#ribbon-b)" />
    </g>
  </svg>
);

export default Backdrop;
