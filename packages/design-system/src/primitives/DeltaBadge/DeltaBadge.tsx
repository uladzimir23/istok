import styles from './DeltaBadge.module.scss';

export type DeltaTone = 'auto' | 'positive' | 'negative' | 'neutral';
export type DeltaSize = 'sm' | 'md';

export interface DeltaBadgeProps {
 /** Percentage value; sign determines auto tone. Displayed with '+' prefix when positive. */
  value: number;
 /** Digits after decimal. Default 0. */
  precision?: number;
 /** Suffix after number. Default '%'. Pass '' for raw. */
  suffix?: string;
 /** Tone; 'auto' inferred from sign (>0 positive, <0 negative, 0 neutral). */
  tone?: DeltaTone;
 /** Show arrow ↑/↓. Default true. Hidden when tone=neutral. */
  arrow?: boolean;
 /** Size. Default 'md' — matches Badge; 'sm' for inline near hero numbers. */
  size?: DeltaSize;
  className?: string;
}

function resolveTone(tone: DeltaTone, value: number): 'positive' | 'negative' | 'neutral' {
  if (tone === 'auto') {
    if (value > 0) return 'positive';
    if (value < 0) return 'negative';
    return 'neutral';
  }
  return tone;
}

export function DeltaBadge({
  value,
  precision = 0,
  suffix = '%',
  tone = 'auto',
  arrow = true,
  size = 'md',
  className = '',
}: DeltaBadgeProps) {
  const resolved = resolveTone(tone, value);
  const formatted = `${value > 0 ? '+' : ''}${value.toFixed(precision)}${suffix}`;
  const cls = [styles.badge, styles[resolved], styles[size], className].filter(Boolean).join(' ');
  const showArrow = arrow && resolved !== 'neutral';

  return (
    <span className={cls}>
      {showArrow && (
        <span aria-hidden className={styles.arrow}>
          {resolved === 'positive' ? '↑' : '↓'}
        </span>
      )}
      {formatted}
    </span>
  );
}
