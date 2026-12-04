export function KnowledgeHeroIllustration() {
  return (
    <figure
      role="img"
      aria-label="Illustration of the Knowledge Hub showing an Indian Sign Language reference frame, a trilingual hospital communication card in English, Kannada, and Hindi, and a lesson progress indicator."
      className="mx-auto w-full max-w-md"
    >
      <div
        aria-hidden="true"
        className="rounded-2xl border border-[#2C4F7B] bg-[#1B365D] p-4 shadow-sm"
      >
        <div className="rounded-xl border border-[#2C4F7B] bg-[#142B4A] p-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#284973] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#159A96]" />
              <span className="text-xs font-semibold text-[#FFFFFF]">
                Visual Learning Workspace
              </span>
            </div>
            <span className="rounded bg-[#1B365D] px-2 py-0.5 text-[11px] font-semibold text-[#DDF3F0]">
              EN &middot; KN &middot; HI
            </span>
          </div>

          <svg
            viewBox="0 0 380 185"
            className="mt-3 h-auto w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Left panel: ISL visual frame */}
            <rect
              x="4"
              y="8"
              width="174"
              height="112"
              rx="10"
              fill="#1B365D"
              stroke="#2C4F7B"
              strokeWidth="1.5"
            />
            <circle cx="91" cy="54" r="24" fill="#159A96" fillOpacity="0.2" />
            <path
              d="M79 62 V47 C79 44.8 80.8 43 83 43 C85.2 43 87 44.8 87 47 V56 M87 44 C87 41.8 88.8 40 91 40 C93.2 40 95 41.8 95 44 V56 M95 46 C95 43.8 96.8 42 99 42 C101.2 42 103 43.8 103 46 V60 C103 66.6 97.6 72 91 72 C84.4 72 79 66.6 79 60"
              stroke="#DDF3F0"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="34" y="92" width="114" height="10" rx="5" fill="#245B85" />
            <rect x="48" y="95" width="86" height="4" rx="2" fill="#DDF3F0" fillOpacity="0.9" />

            {/* Right panel: Hospital communication steps */}
            <rect
              x="192"
              y="8"
              width="184"
              height="112"
              rx="10"
              fill="#FFFFFF"
            />
            <rect x="208" y="24" width="68" height="12" rx="6" fill="#DDF3F0" />
            <rect x="216" y="28" width="52" height="4" rx="2" fill="#0D6E6B" />
            <rect x="208" y="48" width="152" height="10" rx="4" fill="#172B3A" fillOpacity="0.82" />
            <rect x="208" y="66" width="130" height="8" rx="4" fill="#637381" fillOpacity="0.45" />
            <rect x="208" y="84" width="144" height="22" rx="6" fill="#F3F6F8" stroke="#E1E8ED" />
            <circle cx="222" cy="95" r="5" fill="#159A96" />
            <rect x="234" y="92" width="96" height="6" rx="3" fill="#245B85" fillOpacity="0.7" />

            {/* Bottom bar: Guided progress strip */}
            <rect
              x="4"
              y="134"
              width="372"
              height="44"
              rx="10"
              fill="#1B365D"
              stroke="#2C4F7B"
              strokeWidth="1.2"
            />
            <circle cx="26" cy="156" r="8" fill="#159A96" />
            <path
              d="M22.5 156 L25 158.5 L30 153.5"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="44" y="148" width="128" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.9" />
            <rect x="44" y="159" width="196" height="5" rx="2.5" fill="#C6D4E3" fillOpacity="0.5" />
            <rect x="276" y="146" width="84" height="20" rx="6" fill="#159A96" />
            <rect x="291" y="153" width="54" height="5" rx="2.5" fill="#FFFFFF" />
          </svg>
        </div>
      </div>
    </figure>
  );
}
