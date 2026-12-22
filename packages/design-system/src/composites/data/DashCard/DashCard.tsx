import type { ReactNode } from 'react';
import styles from './DashCard.module.scss';

export interface DashCardSplit {
  dt: ReactNode;
  dd: ReactNode;
}

export interface DashCardProps {
  title: ReactNode;
  /** Mono eyebrow below the title */
  sub?: ReactNode;
  /** Top-right slot — button, link, or any node */
  action?: ReactNode;
  /** Large serif metric value */
  metric?: ReactNode;
  /** Small mono label after the metric, e.g. "ms" */
  metricSuffix?: ReactNode;
  /** Inline badge right of the metric (TrendChip) */
  trend?: ReactNode;
  /** Small mono note below the metric */
  note?: ReactNode;
  /** Free-form middle content (charts, lists, feeds) */
  children?: ReactNode;
  /** 2-col stat row pinned to the bottom */
  split?: [DashCardSplit, DashCardSplit];
  /** Sticky footer below the split (links, CTAs) */
  footer?: ReactNode;
  /** Full-bleed bottom strip — rendered outside card padding (sparklines) */
  ambient?: ReactNode;
  /** Subtle color accent: gradient tint + gradient metric text */
  tone?: 'default' | 'blue' | 'green';
  className?: string;
}

export function DashCard({
  title,
  sub,
  action,
  metric,
  metricSuffix,
  trend,
  note,
  children,
  split,
  footer,
  ambient,
  tone = 'default',
  className = '',
}: DashCardProps) {
  return (
    <div className={`${styles.card} ${className}`} data-tone={tone !== 'default' ? tone : undefined}>
      <div className={styles.head}>
        <div className={styles.headMain}>
          <h2 className={styles.title}>{title}</h2>
          {sub && <p className={styles.sub}>{sub}</p>}
        </div>
        {action && <div className={styles.action}>{action}</div>}
      </div>

      {metric !== undefined && (
        <div className={styles.metric}>
          <span className={styles.metricValue}>{metric}</span>
          {metricSuffix && <span className={styles.metricSuffix}>{metricSuffix}</span>}
          {trend && <span className={styles.metricTrend}>{trend}</span>}
        </div>
      )}

      {note && <p className={styles.note}>{note}</p>}

      {children && <div className={styles.body}>{children}</div>}

      {split && (
        <dl className={styles.split}>
          <div>
            <dt>{split[0].dt}</dt>
            <dd>{split[0].dd}</dd>
          </div>
          <div className={styles.splitEnd}>
            <dt>{split[1].dt}</dt>
            <dd>{split[1].dd}</dd>
          </div>
        </dl>
      )}

      {footer && <div className={styles.footer}>{footer}</div>}

      {ambient && <div className={styles.ambient}>{ambient}</div>}
    </div>
  );
}
