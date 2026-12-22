import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './NetworkListItem.module.scss';

export interface NetworkListItemProps extends Omit<ComponentPropsWithoutRef<'li'>, 'onClick' | 'value'> {
  /** Network name (AppLovin, Meta, etc). */
  name: ReactNode;
  /** Status dot color (CSS color). */
  color: string;
  /** Right-side primary value (e.g. "184ms", "32 calls"). */
  value: ReactNode;
  /** Right-side secondary (e.g. percent share). */
  meta?: ReactNode;
  /** Thin horizontal bar под name — % share визуально (0-100). */
  share?: number;
  /** Click → drill-down. */
  onClick?: () => void;
}

/**
 * NetworkListItem — row для dashboard network breakdown.
 * Pattern из prototype: dot + name + value с right-align, optional bar внизу,
 * optional share percent справа.
 *
 * Usage:
 *   <NetworkListItem name="AppLovin" color="#FFCB3D" value="184ms" meta="24%" share={65} />
 */
export function NetworkListItem({
  name,
  color,
  value,
  meta,
  share,
  onClick,
  className = '',
  ...rest
}: NetworkListItemProps) {
  const interactive = !!onClick;
  return (
    <li
      className={`${styles.item} ${className}`}
      data-interactive={interactive || undefined}
      {...(interactive ? { onClick, role: 'button', tabIndex: 0 } : {})}
      {...rest}
    >
      <div className={styles.row}>
        <span className={styles.left}>
          <span className={styles.dot} style={{ background: color }} />
          <span className={styles.name}>{name}</span>
        </span>
        <span className={styles.right}>
          <span className={styles.value}>{value}</span>
          {meta && <span className={styles.meta}>{meta}</span>}
        </span>
      </div>
      {share != null && (
        <div className={styles.bar}>
          <span
            className={styles.barFill}
            style={{ width: `${Math.min(100, Math.max(0, share))}%`, background: color }}
          />
        </div>
      )}
    </li>
  );
}
