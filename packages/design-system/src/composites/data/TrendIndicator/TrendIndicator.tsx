import styles from './TrendIndicator.module.scss';

export interface TrendIndicatorProps {
 /** Дельта в процентах (+12 = up 12%, -5 = down 5%, 0 = flat). */
  deltaPct: number;
 /** Направление, при котором дельта = «хорошо». Default = 'up'. */
  positiveDirection?: 'up' | 'down';
 /** Дополнительный контекст: «vs. прошлая неделя». */
  label?: string;
}

/**
 * Стрелка ↑/↓ + процент, окрашенные согласно `positiveDirection`.
 * Например: для payout-задержки (dayGap) positiveDirection='down' 
 * снижение = хорошо (зелёный).
 */
export function TrendIndicator(props: TrendIndicatorProps) {
  const { deltaPct, positiveDirection = 'up', label } = props;
  const tone =
    deltaPct === 0
      ? 'flat'
      : deltaPct > 0
        ? positiveDirection === 'up'
          ? 'ok'
          : 'danger'
        : positiveDirection === 'down'
          ? 'ok'
          : 'danger';

  const arrow = deltaPct === 0 ? '→' : deltaPct > 0 ? '↑' : '↓';
  const abs = Math.abs(deltaPct).toFixed(deltaPct % 1 === 0 ? 0 : 1);

  return (
    <span className={styles.root} data-tone={tone}>
      <span className={styles.arrow} aria-hidden>{arrow}</span>
      <span className={styles.value}>{abs}%</span>
      {label && <span className={styles.label}>{label}</span>}
    </span>
  );
}
