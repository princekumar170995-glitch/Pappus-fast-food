export default function BrandLogo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#C83226] text-white flex items-center justify-center shadow-sm shadow-[#C83226]/25 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="w-6 h-6" fill="none">
          {/* Wok bowl */}
          <path
            d="M7 22c0 6.5 5.8 11 13 11s13-4.5 13-11H7z"
            fill="currentColor"
          />
          {/* Wok handle */}
          <path
            d="M32 21l5.5-2"
            stroke="#FBBF24"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Steam / Flame wisps */}
          <path
            d="M14 17c0-3 2.5-3.5 2.5-6.5M20 16.5c0-3.5 2.5-4 2.5-7.5M26 17c0-3 2.5-3.5 2.5-6.5"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight block ${titleSize} ${
            dark ? 'text-white' : 'text-[#1C1917]'
          }`}
        >
          Pappu&apos;s <span className="text-[#C83226]">Fast Food</span>
        </span>
        <span
          className={`block text-[11px] font-medium tracking-wide uppercase ${
            dark ? 'text-stone-400' : 'text-[#57534E]'
          }`}
        >
          Station Road • Bihar Sharif
        </span>
      </div>
    </div>
  );
}
