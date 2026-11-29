import type { SVGProps } from 'react';

interface JalsetuWordmarkProps extends SVGProps<SVGSVGElement> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
}

const sizes = {
  sm: { width: 120, height: 32 },
  md: { width: 160, height: 42 },
  lg: { width: 200, height: 52 },
};

/**
 * JALSETU wordmark with integrated water-bridge motif.
 * The 'bridge' connecting JAL (water) and SETU (bridge) is visualised
 * as an organic wave arc between the two word-parts.
 */
export function JalsetuWordmark({
  size = 'md',
  variant = 'dark',
  ...props
}: JalsetuWordmarkProps) {
  const { width, height } = sizes[size];
  const textColor = variant === 'dark' ? '#292F2B' : '#F6F1E7';
  const accentColor = '#315D4B';
  const waveColor = variant === 'dark' ? '#DCE9D9' : 'rgba(220,233,217,0.4)';

  return (
    <svg
      viewBox="0 0 200 52"
      width={width}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="JALSETU"
      role="img"
      {...props}
    >
      {/* Water drop icon */}
      <path
        d="M16 8c0 0-8 10-8 16a8 8 0 1 0 16 0c0-6-8-16-8-16z"
        fill={accentColor}
        opacity={0.9}
      />
      <path
        d="M13 20a3 3 0 0 0 3 3"
        stroke={waveColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* JAL text */}
      <text
        x="34"
        y="34"
        fontFamily="'Fraunces', Georgia, serif"
        fontWeight="700"
        fontSize="26"
        letterSpacing="-0.5"
        fill={textColor}
      >
        JAL
      </text>

      {/* Bridge wave connecting JAL to SETU */}
      <path
        d="M94 28 Q104 16 114 28"
        stroke={accentColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M97 32 Q104 22 111 32"
        stroke={waveColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* SETU text */}
      <text
        x="118"
        y="34"
        fontFamily="'Fraunces', Georgia, serif"
        fontWeight="700"
        fontSize="26"
        letterSpacing="-0.5"
        fill={textColor}
      >
        SETU
      </text>

      {/* Subtle underline wave */}
      <path
        d="M34 42 Q70 46 100 42 Q140 38 180 42"
        stroke={accentColor}
        strokeWidth="1"
        strokeLinecap="round"
        opacity={0.25}
        fill="none"
      />
    </svg>
  );
}
