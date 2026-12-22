import type { ReactNode, ComponentPropsWithoutRef } from 'react';
import { DeltaBadge, type DeltaTone } from '../../../primitives/DeltaBadge/DeltaBadge.tsx';
import { Sparkline } from '../../../primitives/Sparkline/Sparkline.tsx';
import styles from './KpiCard.module.scss';

export interface KpiCardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onClick'> {
  /** Uppercase mono-caps label сверху, напр. "MCP CALLS · 24H". */
  label: ReactNode;
  /** Большое число — само значение. */
  value: ReactNode;
  /** Suffix прямо после value (unit). */
  valueSuffix?: ReactNode;
  /** Optional meta row ("vs 128 last week") под value. */
  meta?: ReactNode;
  /** Optional delta (DeltaBadge). value — percent, tone — auto / inverted via tone='negative' manual. */
  trend?: {
    value: number;
    tone?: DeltaTone;
    suffix?: string;
    precision?: number;
  };
  /** Optional sparkline data (last N values). */
  sparkline?: number[];
  sparklineColor?: string;
  /** Click → navigate / drill-down. */
  onClick?: () => void;
  /** State: idle / loading. */
  loading?: boolean;
  /** Visual accent (ok/warn/danger/accent) — тонкая вертикальная полоса слева. */
  accent?: 'ok' | 'warn' | 'danger' | 'accent' | 'neutral';
}

/**
 * KpiCard — unified dashboard KPI tile. Composite из Sparkline + TrendBadge.
 * Единый визуальный ритм для всех dashboards. Поддерживает click-to-drill,
 * loading state (skeleton value), sentiment accent bar.
 */
export function KpiCard({
  label,
  value,
  valueSuffix,
  meta,
  trend,
  sparkline,
  sparklineColor,
  onClick,
  loading = false,
  accent = 'neutral',
  className = '',
  ...rest
}: KpiCardProps) {
  const interactive = !!onClick;
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      className={`${styles.card} ${className}`}
      data-accent={accent}
      data-interactive={interactive || undefined}
      onClick={onClick}
      {...(rest as Record<string, unknown>)}
    >
      <div className={styles.head}>
        <span className={styles.label}>{label}</span>
        {trend && !loading && <DeltaBadge {...trend} size="sm" />}
      </div>

      <div className={styles.value}>
        {loading ? (
          <span className={styles.skeleton} aria-label="Loading" />
        ) : (
          <>
            <span className={styles.valueNum}>{value}</span>
            {valueSuffix && <span className={styles.valueSuffix}>{valueSuffix}</span>}
          </>
        )}
      </div>

      {meta && !loading && <div className={styles.meta}>{meta}</div>}

      {sparkline && sparkline.length > 1 && !loading && (
        <div className={styles.spark}>
          <Sparkline
            values={sparkline}
            {...(sparklineColor ? { color: sparklineColor } : {})}
            height={32}
          />
        </div>
      )}
    </Tag>
  );
}
