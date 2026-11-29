/**
 * Marka işareti "saat jetonu" (uygulama simgesiyle aynı çizim: scripts/generate-assets.mjs markSvg).
 * Giriş ve kurulum ekranlarının başında kullanılır. Mobil: components/brand-mark.tsx
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <linearGradient id="bm-coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3f6ee" /><stop offset="1" stopColor="#a9d3cf" /></linearGradient>
        <clipPath id="bm-clip"><rect x="0" y="0" width="100" height="63" /></clipPath>
      </defs>
      <g clipPath="url(#bm-clip)">
        <circle cx="50" cy="44" r="25" fill="url(#bm-coin)" />
        <circle cx="50" cy="44" r="25" fill="none" stroke="#5b91a3" strokeWidth="2.4" />
        <path d="M50 31 V44 L59 49" fill="none" stroke="#1d2a44" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="44" r="3.2" fill="#1d2a44" />
      </g>
      <rect x="18" y="62" width="64" height="9" rx="4.5" fill="#5b91a3" />
      <rect x="26" y="64.6" width="48" height="3.8" rx="1.9" fill="#0a1220" />
      <path d="M30 78 H70" stroke="#5b91a3" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
