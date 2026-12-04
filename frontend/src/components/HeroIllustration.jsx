export function HeroIllustration() {
  return (
    <div
      className="relative mx-auto w-full max-w-md select-none"
      aria-hidden="true"
    >
      <div className="ab-glass ab-float rounded-3xl p-5 shadow-md">
        <svg
          viewBox="0 0 420 300"
          className="h-auto w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="presentation"
        >
          <defs>
            <linearGradient id="abHeroBg" x1="0" y1="0" x2="420" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="55%" stopColor="#F0FDFA" />
              <stop offset="100%" stopColor="#EEF2FF" />
            </linearGradient>
            <linearGradient id="abPulseGrad" x1="65" y1="150" x2="355" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F294A" />
              <stop offset="50%" stopColor="#0D7A73" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          <rect x="8" y="8" width="404" height="284" rx="24" fill="url(#abHeroBg)" />

          {/* Subtle grid */}
          <circle cx="72" cy="64" r="36" fill="#BAE6FD" fillOpacity="0.45" />
          <circle cx="352" cy="236" r="44" fill="#99F6E4" fillOpacity="0.45" />

          {/* Central platform hub card */}
          <rect x="44" y="42" width="332" height="216" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Top status pills */}
          <rect x="64" y="62" width="110" height="26" rx="13" fill="#0F294A" />
          <circle cx="79" cy="75" r="5" fill="#38BDF8" />
          <rect x="91" y="71" width="68" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.9" />

          <rect x="184" y="62" width="92" height="26" rx="13" fill="#F0FDFA" stroke="#99F6E4" />
          <rect x="198" y="71" width="64" height="8" rx="4" fill="#0D7A73" fillOpacity="0.8" />

          <rect x="286" y="62" width="70" height="26" rx="13" fill="#EEF2FF" stroke="#C7D2FE" />
          <rect x="298" y="71" width="46" height="8" rx="4" fill="#4338CA" fillOpacity="0.75" />

          {/* Waveform / Vital + Accessibility bridge line */}
          <path
            d="M64 148 H122 L140 116 L160 176 L180 128 L198 158 L214 148 H356"
            stroke="url(#abPulseGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Three modular support tiles */}
          <rect x="64" y="186" width="88" height="52" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
          <circle cx="84" cy="204" r="8" fill="#E0E7FF" />
          <circle cx="84" cy="204" r="3.5" fill="#4F46E5" />
          <rect x="74" y="220" width="64" height="7" rx="3.5" fill="#334155" fillOpacity="0.8" />

          <rect x="166" y="186" width="88" height="52" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
          <circle cx="186" cy="204" r="8" fill="#CCFBF1" />
          <circle cx="186" cy="204" r="3.5" fill="#0D7A73" />
          <rect x="176" y="220" width="64" height="7" rx="3.5" fill="#334155" fillOpacity="0.8" />

          <rect x="268" y="186" width="88" height="52" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
          <circle cx="288" cy="204" r="8" fill="#FFE4E6" />
          <circle cx="288" cy="204" r="3.5" fill="#E11D48" />
          <rect x="278" y="220" width="64" height="7" rx="3.5" fill="#334155" fillOpacity="0.8" />
        </svg>
      </div>
    </div>
  );
}
