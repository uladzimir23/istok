import type { ReactNode } from 'react';
import styles from './Charts.module.scss';

export interface GaugeChartProps {
  /** 0-100 (percent). */
  value: number;
  /** Big center value (overrides auto `{value}%`). */
  centerValue?: ReactNode;
  /** Caption под центровым значением. */
  centerLabel?: ReactNode;
  /** Gradient stop colors (from, mid, to). Default — gold palette. */
  gradient?: [string, string, string];
  /** Height в px. Default 120. */
  height?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * GaugeChart — semicircular progress gauge (0-100%).
 * Design matches prototype `/Users/vladimirmazyrec/Downloads/UA · MCP — Dashboard prototype`.
 *
 * Usage:
 *   <GaugeChart value={82} centerLabel="daily limit" />
 */
export function GaugeChart({
  value,
  centerValue,
  centerLabel,
  gradient = ['#FFEBB0', '#FFD253', '#FFC020'],
  height = 120,
  className = '',
  ariaLabel,
}: GaugeChartProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const gradientId = `gauge-grad-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <div
      className={`${styles.gauge} ${className}`}
      style={{ height }}
      role="img"
      aria-label={ariaLabel ?? `${clamped}%`}
    >
      <svg viewBox="0 0 220 120" aria-hidden="true" className={styles.gaugeSvg}>
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1">
            <stop offset="0" stopColor={gradient[0]} />
            <stop offset="0.6" stopColor={gradient[1]} />
            <stop offset="1" stopColor={gradient[2]} />
          </linearGradient>
        </defs>
        <path
          className={styles.gaugeTrack}
          d="M20 110 A90 90 0 0 1 200 110"
          fill="none"
        />
        <path
          d="M20 110 A90 90 0 0 1 200 110"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={10}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${clamped} 100`}
          className={styles.gaugeFill}
        />
      </svg>
      <div className={styles.gaugeLabel}>
        <span className={styles.gaugeValue}>
          {centerValue ?? (
            <>
              {Math.round(clamped)}
              <small>%</small>
            </>
          )}
        </span>
        {centerLabel && <span className={styles.gaugeCap}>{centerLabel}</span>}
      </div>
    </div>
  );
}
