import type { ReactNode } from 'react';

export type BadgeVariant = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

export function Badge({
  variant = 'neutral',
  className = '',
  children,
}: BadgeProps) {
  const classes = ['badge', `badge-${variant}`, className]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}
