export function StaticBotanicalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full select-none"
        fill="none"
      >
        {/* Minimal garden entrance arch */}
        <g stroke="#171716" strokeOpacity="0.14" strokeWidth="1">
          <path d="M260 800 V320 A340 220 0 0 1 940 320 V800" />
          <path d="M276 800 V320 A324 206 0 0 1 924 320 V800" />
        </g>

        {/* Fine-line botanical stems left & right */}
        <g stroke="#2F4B39" strokeOpacity="0.28" strokeWidth="1.25" strokeLinecap="round">
          <path d="M120 800 C138 610 185 450 245 270" />
          <path d="M168 615 C225 585 268 555 298 525" />
          <path d="M192 505 C140 480 108 450 82 418" />
          <path d="M218 395 C265 375 295 352 325 322" />

          <path d="M1080 800 C1050 595 995 425 935 235" />
          <path d="M1022 595 C965 568 928 538 896 508" />
          <path d="M988 475 C1042 448 1078 418 1110 382" />
          <path d="M962 365 C916 345 885 320 855 292" />
        </g>

        {/* Subtle botanical leaf washes */}
        <g fill="#B9C6AC" fillOpacity="0.35">
          <ellipse cx="298" cy="525" rx="18" ry="6" transform="rotate(-26 298 525)" />
          <ellipse cx="82" cy="418" rx="16" ry="5.5" transform="rotate(32 82 418)" />
          <ellipse cx="896" cy="508" rx="18" ry="6" transform="rotate(24 896 508)" />
          <ellipse cx="1110" cy="382" rx="16" ry="5.5" transform="rotate(-30 1110 382)" />
        </g>

        {/* Moss-green accent buds */}
        <g fill="#2F4B39" fillOpacity="0.65">
          <circle cx="600" cy="100" r="3" />
          <circle cx="245" cy="270" r="3" />
          <circle cx="935" cy="235" r="3" />
          <circle cx="325" cy="322" r="2.2" />
          <circle cx="855" cy="292" r="2.2" />
        </g>
      </svg>
    </div>
  );
}
