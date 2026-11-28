interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const isLightText = variant === 'light';

  const frameColor = isLightText ? '#FFFFFF' : '#102B3F';
  const waterPrimary = isLightText ? '#38BDF8' : '#176B87';
  const waterSecondary = isLightText ? '#2DD4BF' : '#138A8A';
  const enviroColor = isLightText ? '#4ADE80' : '#236B50';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width="46"
        height="38"
        viewBox="0 0 60 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Dynamic Water Waves Flowing In Front of the E */}
        <path
          d="M2 20C6.5 14.5 11.5 14.5 16 19.5C19 22.8 21.5 22.5 24 20.5V26.5C21 28.5 17.5 28.5 14 25C10.2 21.2 6.2 21.5 2 26V20Z"
          fill={waterPrimary}
        />
        <path
          d="M4 31C8.2 26.5 12.5 26.5 16.5 30.8C19.2 33.5 21.6 33.4 24 31.8V37.2C20.8 39 17.4 39 14.2 35.8C10.8 32.4 7.2 32.5 4 36.2V31Z"
          fill={waterSecondary}
        />
        <path
          d="M7 11.5C10.5 8 14.2 8.2 17.5 11.5C19.6 13.6 21.8 13.8 24 12.4V16.6C21.2 18 18.2 17.6 15.6 15C12.8 12.2 9.8 12.2 7 15V11.5Z"
          fill={waterSecondary}
          opacity="0.9"
        />

        {/* Sharp Architectural Geometric E */}
        <path
          d="M27 7H35.5V33H56.5L51 41H27V7Z"
          fill={frameColor}
        />
        <path
          d="M38.5 7H56.5L51 14.5H38.5V7Z"
          fill={enviroColor}
        />
        <path
          d="M38.5 19.5H52L46.8 27H38.5V19.5Z"
          fill={waterPrimary}
        />
      </svg>

      <span
        className={`font-display text-base sm:text-lg font-extrabold tracking-[0.04em] whitespace-nowrap shrink-0 ${
          isLightText ? 'text-white' : 'text-[#102B3F]'
        }`}
      >
        ENVIRO{' '}
        <span
          className={`font-semibold tracking-[0.06em] ${
            isLightText ? 'text-[#7DD3FC]' : 'text-[#176B87]'
          }`}
        >
          ENGINEERS
        </span>
      </span>
    </span>
  );
}
