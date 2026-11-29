import type { ReactNode } from 'react';
import type { FacilityStatus } from '@/types';

interface BadgeProps {
  children: ReactNode;
  color?: 'forest' | 'mint' | 'peach' | 'butter' | 'charcoal' | 'red';
  size?: 'sm' | 'md';
  className?: string;
  dot?: boolean;
}

const colorStyles: Record<string, string> = {
  forest: 'bg-forest/10 text-forest border-forest/20',
  mint: 'bg-mint text-forest-dark border-mint-dark/30',
  peach: 'bg-peach text-charcoal border-peach/50',
  butter: 'bg-butter text-charcoal border-butter/50',
  charcoal: 'bg-charcoal/10 text-charcoal border-charcoal/15',
  red: 'bg-red-50 text-red-700 border-red-200',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export function Badge({
  children,
  color = 'forest',
  size = 'sm',
  className = '',
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-medium
        rounded-[var(--radius-badge)]
        border
        ${colorStyles[color]}
        ${sizeStyles[size]}
        ${className}
      `}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      )}
      {children}
    </span>
  );
}

/* ─── Status Badge with semantic colours ─── */

const statusConfig: Record<FacilityStatus, { label: string; color: BadgeProps['color'] }> = {
  functional: { label: 'Functional', color: 'forest' },
  needs_repair: { label: 'Needs Repair', color: 'butter' },
  non_functional: { label: 'Non-functional', color: 'red' },
  under_maintenance: { label: 'Under Maintenance', color: 'peach' },
  unknown: { label: 'Unknown (Uninspected)', color: 'charcoal' },
};

interface StatusBadgeProps {
  status: FacilityStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({ status, size = 'sm', className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <Badge color={config.color} size={size} dot className={className}>
      {config.label}
    </Badge>
  );
}
