import styles from './Sparkline.module.scss';

interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  ariaLabel?: string;
  /** Показывать пунктирный zero-baseline */
  baseline?: boolean;
}

/**
 * Мини-график для KPI-карточек. Auto-scale по min/max values.
 * brand-lab §.spark canon.
 */
export function Sparkline({
  values,
  width = 120,
  height = 32,
  color = 'var(--accent)',
  className = '',
  ariaLabel = 'trend',
  baseline = false,
}: SparklineProps) {
  if (values.length < 2) {
    return (
      <svg
        className={`${styles.spark} ${className}`}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-label={ariaLabel}
      >
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="currentColor"
          style={{ color: 'var(--hairline)' }}
          strokeDasharray="2 2"
        />
      </svg>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  const padY = 3;
  const usableH = height - padY * 2;

  const points = values
    .map((v, i) => {
      const x = i * stepX;
      const y = height - padY - ((v - min) / range) * usableH;
      return `${x},${y.toFixed(2)}`;
    })
    .join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg
      className={`${styles.spark} ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-label={ariaLabel}
      style={{ color }}
    >
      {baseline && (
        <line
          x1={0}
          y1={height - padY}
          x2={width}
          y2={height - padY}
          stroke="currentColor"
          style={{ color: 'var(--hairline)' }}
          strokeDasharray="2 2"
        />
      )}
      <polygon
        fill="currentColor"
        opacity={0.08}
        points={areaPoints}
      />
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
