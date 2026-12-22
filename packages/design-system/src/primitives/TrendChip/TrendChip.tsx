import { HiArrowUp, HiArrowDown } from '../../icons/hugeicons.tsx';
import styles from './TrendChip.module.scss';

interface TrendChipProps {
  pct: number;
  /** When true, positive delta is bad (e.g. latency, error rate) */
  inverse?: boolean;
  decimals?: number;
}

export function TrendChip({ pct, inverse = false, decimals = 1 }: TrendChipProps) {
  const up = pct >= 0;
  const good = inverse ? !up : up;
  const abs = Math.abs(pct).toFixed(decimals);

  return (
    <span className={styles.chip} data-good={good ? 'true' : 'false'}>
      {up ? <HiArrowUp size={10} /> : <HiArrowDown size={10} />}
      {abs}%
    </span>
  );
}
