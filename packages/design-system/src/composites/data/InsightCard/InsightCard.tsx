import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './InsightCard.module.scss';

export interface InsightCardProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Top-right badge (chip). */
  badge?: ReactNode;
  /** Main message / insight prose. */
  message: ReactNode;
  /** Pending items (chips, bullets). */
  items?: ReactNode;
  /** Avatars stack showing who's involved. */
  avatars?: ReactNode;
  /** Action buttons (Review, Later, etc). */
  actions?: ReactNode;
  /** Visual accent — gradient palette. Default 'warm' (yellow/orange/lavender). */
  tone?: 'warm' | 'cool' | 'rose';
}

/**
 * InsightCard — warm gradient feature card для dashboards.
 * Pattern из prototype `/Users/vladimirmazyrec/Downloads/UA · MCP — Dashboard prototype`:
 * yellow→orange→lavender gradient фон, frosted glass pending chips, avatars,
 * action buttons в low position (via flex: 1 на body).
 *
 * Usage:
 *   <InsightCard
 *     title="Spend-guard"
 *     subtitle="2 действия ждут confirm"
 *     badge={<Badge variant="warn">Pending</Badge>}
 *     items={<>...pending chips...</>}
 *     avatars={<>...</>}
 *     message="Бюджет AppLovin +40 %..."
 *     actions={<><Button>Review</Button><Button>Later</Button></>}
 *   />
 */
export function InsightCard({
  title,
  subtitle,
  badge,
  message,
  items,
  avatars,
  actions,
  tone = 'warm',
  className = '',
  ...rest
}: InsightCardProps) {
  return (
    <section className={`${styles.card} ${className}`} data-tone={tone} {...rest}>
      <div className={styles.top}>
        <div className={styles.titleBlock}>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {badge && <div className={styles.badge}>{badge}</div>}
      </div>

      <div className={styles.body}>
        {items && <ul className={styles.items}>{items}</ul>}
        {avatars && <div className={styles.avatars}>{avatars}</div>}
        {message && <p className={styles.message}>{message}</p>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </section>
  );
}
