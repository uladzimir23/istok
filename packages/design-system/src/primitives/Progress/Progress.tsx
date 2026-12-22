import styles from './Progress.module.scss';

interface ProgressProps {
  value: number; // 0..100
  max?: number;
  className?: string;
  ariaLabel?: string;
}

// brand-lab .progress — thin bar (4px), accent-filled.
export function Progress({ value, max = 100, className = '', ariaLabel }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={`${styles.progress} ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={ariaLabel}
    >
      <div className={styles.bar} style={{ width: `${pct}%` }} />
    </div>
  );
}
