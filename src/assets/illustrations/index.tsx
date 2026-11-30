/**
 * JALSETU — Standard SVG Icons
 *
 * Clean, standard vector SVG icons for WASH categories and facilities.
 * Replaces AI-generated drawings with crisp, accessible standard icons.
 */
import type { SVGProps } from 'react';

interface IllustrationProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/* ─── Standard SVG Icon: Drinking Water Point ─── */
export function WaterIllustration({ size = 32, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="24" cy="24" r="22" fill="#DCE9D9" fillOpacity="0.6" stroke="#315D4B" strokeWidth="1.5" strokeOpacity="0.2" />
      <path
        d="M24 12C24 12 16 21 16 27C16 31.4183 19.5817 35 24 35C28.4183 35 32 31.4183 32 27C32 21 24 12 24 12Z"
        fill="#315D4B"
      />
      <path
        d="M20 27C20 24 22 21.5 24 18"
        stroke="#DCE9D9"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─── Standard SVG Icon: School Building ─── */
export function SchoolIllustration({ size = 32, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="24" cy="24" r="22" fill="#EBD7C4" fillOpacity="0.6" stroke="#8A6B47" strokeWidth="1.5" strokeOpacity="0.2" />
      <path d="M14 22L24 15L34 22V34H14V22Z" fill="#315D4B" />
      <path d="M21 34V27H27V34" fill="#F6F1E7" />
      <path d="M18 24H20V26H18V24Z" fill="#DCE9D9" />
      <path d="M28 24H30V26H28V24Z" fill="#DCE9D9" />
      <path d="M24 12V15" stroke="#F3DFA6" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 12L28 13.5L24 15" fill="#F3DFA6" />
    </svg>
  );
}

/* ─── Standard SVG Icon: Handwashing Station ─── */
export function HandwashIllustration({ size = 32, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="24" cy="24" r="22" fill="#F3DFA6" fillOpacity="0.5" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.2" />
      <path d="M18 16H26V20" stroke="#315D4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="26" cy="24" r="1.5" fill="#315D4B" />
      <circle cx="26" cy="28" r="1" fill="#315D4B" opacity="0.6" />
      <path d="M14 31C14 27.5 17.5 25 21 25C23.5 25 25.5 26.5 27 28L34 28" stroke="#315D4B" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 35H32" stroke="#315D4B" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

/* ─── Standard SVG Icon: Sanitation & Latrines ─── */
export function SanitationIllustration({ size = 32, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="24" cy="24" r="22" fill="#DCE9D9" fillOpacity="0.6" stroke="#315D4B" strokeWidth="1.5" strokeOpacity="0.2" />
      <path d="M24 13L33 17V24C33 29.5 29.2 34.6 24 36C18.8 34.6 15 29.5 15 24V17L24 13Z" fill="#315D4B" />
      <path d="M21 24.5L23.5 27L28 22" stroke="#F6F1E7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Standard SVG Icon: Maintenance & Tools ─── */
export function MaintenanceIllustration({ size = 32, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="24" cy="24" r="22" fill="#FEE2E2" fillOpacity="0.6" stroke="#DC2626" strokeWidth="1.5" strokeOpacity="0.2" />
      <path
        d="M29.5 14.5C31.5 16.5 31.8 19.5 30.5 21.8L34.5 25.8C35.2 26.5 35.2 27.5 34.5 28.2L32.2 30.5C31.5 31.2 30.5 31.2 29.8 30.5L25.8 26.5C23.5 27.8 20.5 27.5 18.5 25.5C16.8 23.8 16.5 21.2 17.5 19.2L20.8 22.5L22.5 20.8L19.2 17.5C21.2 16.5 23.8 16.8 25.5 18.5"
        stroke="#315D4B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="24" cy="24" r="3" fill="#315D4B" opacity="0.3" />
    </svg>
  );
}
