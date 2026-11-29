/**
 * JALSETU — Original SVG Illustrations
 *
 * Each illustration uses the brand palette and organic shapes.
 * They are designed as React components for easy reuse and theming.
 */
import type { SVGProps } from 'react';

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/* ─── Water Drop / Drinking Water ─── */
export function WaterIllustration({ size = 120, ...props }: IllustrationProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background circle */}
      <circle cx="60" cy="60" r="56" fill="#DCE9D9" opacity="0.5" />

      {/* Water body */}
      <path
        d="M30 70 Q45 60 60 70 Q75 80 90 70 L90 95 Q75 100 60 95 Q45 100 30 95Z"
        fill="#315D4B"
        opacity="0.2"
      />
      <path
        d="M30 75 Q45 65 60 75 Q75 85 90 75 L90 95 Q75 100 60 95 Q45 100 30 95Z"
        fill="#315D4B"
        opacity="0.35"
      />

      {/* Large water drop */}
      <path
        d="M60 18c0 0-20 24-20 38a20 20 0 1 0 40 0c0-14-20-38-20-38z"
        fill="#315D4B"
      />
      {/* Highlight on drop */}
      <path
        d="M50 48a8 8 0 0 0 6 10"
        stroke="#DCE9D9"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Small decorative drops */}
      <circle cx="28" cy="42" r="3" fill="#315D4B" opacity="0.3" />
      <circle cx="92" cy="38" r="2" fill="#315D4B" opacity="0.25" />
      <circle cx="86" cy="50" r="2.5" fill="#315D4B" opacity="0.2" />
    </svg>
  );
}

/* ─── School Building ─── */
export function SchoolIllustration({ size = 120, ...props }: IllustrationProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background */}
      <circle cx="60" cy="60" r="56" fill="#EBD7C4" opacity="0.4" />

      {/* Ground */}
      <ellipse cx="60" cy="98" rx="45" ry="6" fill="#315D4B" opacity="0.1" />

      {/* Main building body */}
      <rect x="25" y="50" width="70" height="42" rx="3" fill="#F6F1E7" stroke="#315D4B" strokeWidth="2" />

      {/* Roof */}
      <path
        d="M20 52 L60 28 L100 52Z"
        fill="#315D4B"
      />
      <path
        d="M20 52 L60 28 L100 52"
        stroke="#315D4B"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Door */}
      <rect x="52" y="68" width="16" height="24" rx="8" fill="#315D4B" opacity="0.8" />
      <circle cx="64" cy="82" r="1.5" fill="#F3DFA6" />

      {/* Windows */}
      <rect x="32" y="58" width="12" height="10" rx="1.5" fill="#DCE9D9" stroke="#315D4B" strokeWidth="1.2" />
      <rect x="76" y="58" width="12" height="10" rx="1.5" fill="#DCE9D9" stroke="#315D4B" strokeWidth="1.2" />
      <line x1="38" y1="58" x2="38" y2="68" stroke="#315D4B" strokeWidth="0.8" />
      <line x1="82" y1="58" x2="82" y2="68" stroke="#315D4B" strokeWidth="0.8" />

      {/* Flag */}
      <line x1="60" y1="20" x2="60" y2="28" stroke="#315D4B" strokeWidth="1.5" />
      <path d="M60 20 L72 24 L60 28Z" fill="#F3DFA6" />

      {/* Small tree */}
      <circle cx="105" cy="78" r="8" fill="#315D4B" opacity="0.3" />
      <circle cx="102" cy="74" r="6" fill="#315D4B" opacity="0.4" />
      <rect x="103" y="82" width="2" height="10" rx="1" fill="#315D4B" opacity="0.3" />
    </svg>
  );
}

/* ─── Handwashing Station ─── */
export function HandwashIllustration({ size = 120, ...props }: IllustrationProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background */}
      <circle cx="60" cy="60" r="56" fill="#F3DFA6" opacity="0.3" />

      {/* Basin / sink */}
      <path
        d="M30 65 Q30 80 60 82 Q90 80 90 65"
        stroke="#315D4B"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="#F6F1E7"
      />
      <path
        d="M32 67 Q32 78 60 80 Q88 78 88 67"
        fill="#DCE9D9"
        opacity="0.5"
      />

      {/* Tap / faucet */}
      <rect x="56" y="40" width="8" height="18" rx="4" fill="#315D4B" />
      <path
        d="M50 42 Q50 36 56 36 L64 36 Q70 36 70 42"
        stroke="#315D4B"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tap handle */}
      <rect x="66" y="34" width="10" height="4" rx="2" fill="#315D4B" opacity="0.7" />

      {/* Water drops falling */}
      <ellipse cx="60" cy="62" rx="2" ry="3" fill="#315D4B" opacity="0.5" />
      <ellipse cx="58" cy="56" rx="1.5" ry="2" fill="#315D4B" opacity="0.3" />
      <ellipse cx="62" cy="58" rx="1" ry="1.5" fill="#315D4B" opacity="0.4" />

      {/* Hands (simplified) */}
      <path
        d="M42 52 Q48 44 54 50"
        stroke="#EBD7C4"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M78 52 Q72 44 66 50"
        stroke="#EBD7C4"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Soap bubbles */}
      <circle cx="44" cy="48" r="3" fill="#DCE9D9" opacity="0.6" />
      <circle cx="76" cy="46" r="2.5" fill="#DCE9D9" opacity="0.5" />
      <circle cx="48" cy="42" r="2" fill="#DCE9D9" opacity="0.4" />

      {/* Stand */}
      <rect x="44" y="82" width="4" height="20" rx="1" fill="#315D4B" opacity="0.6" />
      <rect x="72" y="82" width="4" height="20" rx="1" fill="#315D4B" opacity="0.6" />
      <rect x="40" y="100" width="40" height="3" rx="1.5" fill="#315D4B" opacity="0.4" />
    </svg>
  );
}

/* ─── Sanitation / Toilet ─── */
export function SanitationIllustration({ size = 120, ...props }: IllustrationProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background */}
      <circle cx="60" cy="60" r="56" fill="#EBD7C4" opacity="0.3" />

      {/* Building structure */}
      <rect x="30" y="30" width="60" height="65" rx="4" fill="#F6F1E7" stroke="#315D4B" strokeWidth="2" />

      {/* Roof */}
      <rect x="26" y="26" width="68" height="8" rx="3" fill="#315D4B" />

      {/* Door */}
      <rect x="42" y="42" width="36" height="50" rx="3" fill="#DCE9D9" stroke="#315D4B" strokeWidth="1.5" />

      {/* Door knob */}
      <circle cx="72" cy="68" r="2.5" fill="#315D4B" />

      {/* Male/Female symbol (universal restroom) */}
      <circle cx="54" cy="56" r="4" stroke="#315D4B" strokeWidth="1.5" fill="none" />
      <line x1="54" y1="60" x2="54" y2="70" stroke="#315D4B" strokeWidth="1.5" />
      <line x1="49" y1="64" x2="59" y2="64" stroke="#315D4B" strokeWidth="1.5" />

      <circle cx="66" cy="56" r="4" stroke="#315D4B" strokeWidth="1.5" fill="none" />
      <line x1="66" y1="60" x2="66" y2="68" stroke="#315D4B" strokeWidth="1.5" />
      <line x1="62" y1="72" x2="66" y2="68" stroke="#315D4B" strokeWidth="1.5" />
      <line x1="70" y1="72" x2="66" y2="68" stroke="#315D4B" strokeWidth="1.5" />

      {/* Checkmark badge */}
      <circle cx="90" cy="36" r="10" fill="#315D4B" />
      <path d="M85 36 L88 39 L95 32" stroke="#F6F1E7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Small decorative leaf */}
      <path d="M24 85 Q28 75 36 80 Q28 82 24 85Z" fill="#315D4B" opacity="0.2" />
      <path d="M96 85 Q92 75 84 80 Q92 82 96 85Z" fill="#315D4B" opacity="0.2" />
    </svg>
  );
}

/* ─── Maintenance / Tools ─── */
export function MaintenanceIllustration({ size = 120, ...props }: IllustrationProps) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* Background */}
      <circle cx="60" cy="60" r="56" fill="#DCE9D9" opacity="0.35" />

      {/* Wrench */}
      <path
        d="M42 38 L72 68"
        stroke="#315D4B"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M36 30 Q32 26 28 30 Q24 34 28 38 L36 38 Z"
        fill="#315D4B"
      />

      {/* Screwdriver */}
      <path
        d="M78 38 L52 68"
        stroke="#F3DFA6"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="74" y="28" width="8" height="14" rx="2" fill="#315D4B" />
      <rect x="76" y="22" width="4" height="8" rx="1" fill="#315D4B" opacity="0.7" />

      {/* Gear/cog */}
      <circle cx="62" cy="82" r="12" fill="none" stroke="#315D4B" strokeWidth="2.5" />
      <circle cx="62" cy="82" r="5" fill="#315D4B" opacity="0.3" />
      {/* Gear teeth */}
      <rect x="59" y="68" width="6" height="6" rx="1" fill="#315D4B" opacity="0.6" />
      <rect x="59" y="90" width="6" height="6" rx="1" fill="#315D4B" opacity="0.6" />
      <rect x="48" y="79" width="6" height="6" rx="1" fill="#315D4B" opacity="0.6" />
      <rect x="70" y="79" width="6" height="6" rx="1" fill="#315D4B" opacity="0.6" />

      {/* Small sparkle */}
      <path d="M90 44 L92 40 L94 44 L98 46 L94 48 L92 52 L90 48 L86 46Z" fill="#F3DFA6" opacity="0.6" />
      <path d="M28 72 L29 70 L30 72 L32 73 L30 74 L29 76 L28 74 L26 73Z" fill="#F3DFA6" opacity="0.5" />
    </svg>
  );
}
