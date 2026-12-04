const PICTOGRAM_ALT_TEXT = {
  'need-help': 'Pictogram of a person raising a hand beside a helping hand asking for assistance',
  'need-water': 'Pictogram of a clear drinking glass filled with water',
  'in-pain': 'Pictogram of a person holding a painful area with pain alert arcs',
  'need-register': 'Pictogram of a registration clipboard form with a checkmark',
  'call-someone': 'Pictogram of a telephone handset with a staff person badge',
  'need-interpreter': 'Pictogram of two speech bubbles showing different language scripts',
  'show-where-to-go': 'Pictogram of a location pin pointing along a route with a directional arrow',
  'need-sit-down': 'Pictogram of a person seated comfortably on a chair',
};

const TONE_BACKGROUNDS = {
  navy: {
    container: 'bg-[#E8EEF3]',
    containerSelected: 'bg-[#FFFFFF]',
  },
  sky: {
    container: 'bg-[#E6F2F8]',
    containerSelected: 'bg-[#FFFFFF]',
  },
  teal: {
    container: 'bg-[#DDF3F0]',
    containerSelected: 'bg-[#FFFFFF]',
  },
  urgent: {
    container: 'bg-[#FDF0EF]',
    containerSelected: 'bg-[#FFFFFF]',
  },
};

export function getPictogramContainerClass(tone, isSelected) {
  const palette = TONE_BACKGROUNDS[tone] || TONE_BACKGROUNDS.navy;
  return isSelected ? palette.containerSelected : palette.container;
}

export function CommunicationPictogram({ id, className = 'h-14 w-14' }) {
  const altText = PICTOGRAM_ALT_TEXT[id] || 'Communication pictogram';

  switch (id) {
    case 'need-help':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Person raising hand for assistance */}
          <circle cx="24" cy="18" r="6" fill="#DDF3F0" stroke="#142B4A" strokeWidth="2.4" />
          <path
            d="M14 48 V36 C14 31 18.2 28 24 28 C29.8 28 34 31 34 36 V48"
            fill="#FFFFFF"
            stroke="#142B4A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 32 L41 19 C42.2 17.2 44.6 17.8 44.8 20 L44.5 29"
            stroke="#159A96"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Supportive open helping hand */}
          <path
            d="M36 45 H47.5 C49.4 45 51 43.4 51 41.5 C51 39.6 49.4 38 47.5 38 H41 L38.5 35.5"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 45 H36 V50 H50 C52 50 53.5 48.6 53.5 46.8"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Small signal arcs */}
          <path d="M47 13 C50 14.5 51.5 17 51.5 20" stroke="#159A96" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'need-water':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Clear drinking glass */}
          <path
            d="M19 14 H45 L41.5 50 C41.2 52 39.6 53.5 37.6 53.5 H26.4 C24.4 53.5 22.8 52 22.5 50 L19 14 Z"
            fill="#FFFFFF"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Water fill with gentle wave */}
          <path
            d="M21.2 31 C24.8 28.8 28.5 33.2 32 31 C35.5 28.8 39.2 33.2 42.8 31 L41 49.5 C40.8 51.2 39.4 52.5 37.6 52.5 H26.4 C24.6 52.5 23.2 51.2 23 49.5 L21.2 31 Z"
            fill="#9ADBD6"
            fillOpacity="0.65"
            stroke="#159A96"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Water droplet highlight */}
          <path
            d="M32 18 C32 18 35.5 22.2 35.5 24.4 C35.5 26.3 33.9 27.8 32 27.8 C30.1 27.8 28.5 26.3 28.5 24.4 C28.5 22.2 32 18 32 18 Z"
            fill="#DDF3F0"
            stroke="#159A96"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="32" cy="14" rx="13" ry="2.5" fill="#F3F6F8" stroke="#245B85" strokeWidth="2.2" />
        </svg>
      );

    case 'in-pain':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Person figure holding painful shoulder/chest */}
          <circle cx="26" cy="18" r="6" fill="#FDF0EF" stroke="#142B4A" strokeWidth="2.4" />
          <path
            d="M14 50 V38 C14 32.5 18.8 29 25.5 29 C32.2 29 37 32.5 37 38 V50"
            fill="#FFFFFF"
            stroke="#142B4A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Arm reaching toward pain point */}
          <path
            d="M19 39 L29 36 L34 39"
            stroke="#9E2A22"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Recognizable pain focal pulse & radiating marks */}
          <circle cx="38" cy="34" r="5" fill="#FDF0EF" stroke="#9E2A22" strokeWidth="2.2" />
          <path d="M38 31.5 V34.5 M38 36.8 V37" stroke="#9E2A22" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M46 27 L50 23 M48 34 H53 M46 41 L50 45"
            stroke="#9E2A22"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'need-register':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Registration clipboard */}
          <rect
            x="14"
            y="14"
            width="30"
            height="38"
            rx="5"
            fill="#FFFFFF"
            stroke="#142B4A"
            strokeWidth="2.4"
          />
          <rect
            x="22"
            y="10"
            width="14"
            height="7"
            rx="2.5"
            fill="#DDF3F0"
            stroke="#245B85"
            strokeWidth="2.2"
          />
          {/* Document form lines */}
          <line x1="21" y1="25" x2="37" y2="25" stroke="#245B85" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="21" y1="32" x2="35" y2="32" stroke="#637381" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="21" y1="39" x2="30" y2="39" stroke="#637381" strokeWidth="2.2" strokeLinecap="round" />
          {/* Checkmark confirmation badge */}
          <circle cx="44" cy="44" r="10" fill="#159A96" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M39.5 44.2 L42.8 47.4 L49 40.8"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'call-someone':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Person / staff assistance badge */}
          <circle cx="43" cy="21" r="10" fill="#DDF3F0" stroke="#159A96" strokeWidth="2.2" />
          <circle cx="43" cy="18.5" r="3" fill="#FFFFFF" stroke="#142B4A" strokeWidth="2" />
          <path
            d="M37.5 27 C38.5 24 40.5 23 43 23 C45.5 23 47.5 24 48.5 27"
            stroke="#142B4A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Classic recognizable telephone handset */}
          <path
            d="M17 19 C15 21 14 24.5 15 28.5 C17.2 37.5 24.5 44.8 33.5 47 C37.5 48 41 47 43 45 L45.5 42.5 C46.8 41.2 46.7 39.1 45.2 38 L39.8 34.2 C38.5 33.3 36.8 33.5 35.8 34.6 L33.8 36.8 C30.4 35.1 26.9 31.6 25.2 28.2 L27.4 26.2 C28.5 25.2 28.7 23.5 27.8 22.2 L24 16.8 C22.9 15.3 20.8 15.2 19.5 16.5 L17 19 Z"
            fill="#FFFFFF"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'need-interpreter':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Left speech bubble (Language 1: A) */}
          <path
            d="M10 16 C10 13.8 11.8 12 14 12 H33 C35.2 12 37 13.8 37 16 V30 C37 32.2 35.2 34 33 34 H21 L14 40 V34 H14 C11.8 34 10 32.2 10 30 V16 Z"
            fill="#FFFFFF"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Distinct letter A */}
          <path
            d="M19.5 28 L23.5 17.5 L27.5 28 M20.8 25 H26.2"
            stroke="#142B4A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right speech bubble (Language 2: universal script glyph) */}
          <path
            d="M27 28 C27 25.8 28.8 24 31 24 H50 C52.2 24 54 25.8 54 28 V42 C54 44.2 52.2 46 50 46 H50 V52 L43 46 H31 C28.8 46 27 44.2 27 42 V28 Z"
            fill="#DDF3F0"
            stroke="#159A96"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Universal script symbol */}
          <path
            d="M40.5 29 V32 M34.5 32 H46.5 M44 32 C43 36.2 40 39.2 35.8 41 M37.8 35 C39.5 37.8 42.2 39.8 45.8 41"
            stroke="#0D6E6B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'show-where-to-go':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Location map pin */}
          <path
            d="M23 14 C17.5 14 13 18.5 13 24 C13 31.2 23 41 23 41 C23 41 33 31.2 33 24 C33 18.5 28.5 14 23 14 Z"
            fill="#DDF3F0"
            stroke="#245B85"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="23" cy="24" r="3.8" fill="#159A96" />
          {/* Dotted route leading to directional arrow */}
          <path
            d="M18 48 H35"
            stroke="#637381"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          {/* Clear directional arrow */}
          <path
            d="M37 38 H51 M45 31 L52 38 L45 45"
            stroke="#142B4A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'need-sit-down':
      return (
        <svg
          viewBox="0 0 64 64"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={altText}
        >
          {/* Chair */}
          <path
            d="M17 24 V42 H36 M20 42 V52 M34 42 V52"
            stroke="#245B85"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Person sitting clearly on chair */}
          <circle cx="26" cy="17" r="5" fill="#DDF3F0" stroke="#142B4A" strokeWidth="2.4" />
          <path
            d="M24 23 L24 36 H37 L42 50"
            stroke="#142B4A"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 27 L33 32"
            stroke="#159A96"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );

    default:
      return null;
  }
}
