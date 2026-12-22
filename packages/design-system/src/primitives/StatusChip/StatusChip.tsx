import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './StatusChip.module.scss';

export interface StatusChipProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  label: ReactNode;
  /** Visual tone — maps to color + optional pulse. */
  tone?: 'live' | 'ok' | 'warn' | 'danger' | 'neutral';
  /** Pulse animation on dot (default: only for 'live'). */
  pulse?: boolean;
}

/**
 * StatusChip — pill-shaped status indicator с цветной точкой.
 * Pattern из prototype `/Users/vladimirmazyrec/Downloads/UA · MCP — Dashboard prototype`:
 * `<span class="status-chip"><span class="pulse"></span> MCP live</span>`
 *
 * Variants:
 *   tone="live" + pulse — зелёная точка с animation (для "service up")
 *   tone="ok" / "warn" / "danger" / "neutral" — статичные
 */
export function StatusChip({
  label,
  tone = 'neutral',
  pulse,
  className = '',
  ...rest
}: StatusChipProps) {
  const shouldPulse = pulse ?? tone === 'live';
  return (
    <span className={`${styles.chip} ${className}`} data-tone={tone} {...rest}>
      <span className={styles.dot} data-pulse={shouldPulse || undefined} aria-hidden="true" />
      {label}
    </span>
  );
}
