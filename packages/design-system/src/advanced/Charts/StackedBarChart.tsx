import type { ReactNode } from 'react';
import styles from './Charts.module.scss';

export interface StackedBarPoint {
  /** X-axis label (e.g. "08:00"). */
  label: string;
  /** Per-series values (must match order of `series`). */
  values: number[];
}

export interface StackedBarSeries {
  name: string;
  /** Fill color. Use tokens: var(--viz-1)..var(--viz-5). */
  color: string;
}

export interface StackedBarChartProps {
  /** Time-axis buckets. */
  data: StackedBarPoint[];
  /** Series meta — order matches per-bucket values array. */
  series: StackedBarSeries[];
  title?: ReactNode;
  tag?: ReactNode;
  height?: number;
  /** Y-axis label steps. Default 4. */
  yTicks?: number;
  /** Показать легенду под графиком. Default true. */
  legend?: boolean;
  /** Отметка "now" — индекс bucket'а на котором рисуется вертикальная пунктирная линия. */
  nowIndex?: number;
  /** Кастомный label для маркера (default "now"). */
  nowLabel?: ReactNode;
  emptyMessage?: string;
}

const W = 640;
const LEFT_PAD = 36;
const RIGHT_PAD = 8;
const TOP_PAD = 24;
const LABEL_SPACE = 20;

export function StackedBarChart({
  data,
  series,
  title,
  tag,
  height = 260,
  yTicks = 4,
  legend = true,
  nowIndex,
  nowLabel = 'now',
  emptyMessage = 'no data',
}: StackedBarChartProps) {
  if (data.length === 0 || series.length === 0) {
    return (
      <div className={styles.wrap}>
        {(title || tag) && (
          <div className={styles.header}>
            {title && <h4 className={styles.title}>{title}</h4>}
            {tag && <span className={styles.tag}>{tag}</span>}
          </div>
        )}
        <div className={styles.empty}>{emptyMessage}</div>
      </div>
    );
  }

  const chartH = height - TOP_PAD - LABEL_SPACE;
  const chartW = W - LEFT_PAD - RIGHT_PAD;

  const sums = data.map((d) => d.values.reduce((s, v) => s + v, 0));
  const maxSum = Math.max(...sums, 1);

  const n = data.length;
  const slot = chartW / n;
  const barW = Math.min(28, slot * 0.7);

  return (
    <div className={styles.wrap}>
      {(title || tag) && (
        <div className={styles.header}>
          {title && <h4 className={styles.title}>{title}</h4>}
          {tag && <span className={styles.tag}>{tag}</span>}
        </div>
      )}

      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={typeof title === 'string' ? title : 'stacked bar chart'}
      >
        {/* Y grid + labels */}
        {Array.from({ length: yTicks + 1 }).map((_, i) => {
          const y = TOP_PAD + (chartH / yTicks) * i;
          const value = Math.round(maxSum * (1 - i / yTicks));
          return (
            <g key={i}>
              <line
                x1={LEFT_PAD}
                y1={y}
                x2={W - RIGHT_PAD}
                y2={y}
                stroke="var(--hairline-soft)"
                strokeWidth={1}
                strokeDasharray={i === yTicks ? undefined : '2 4'}
              />
              <text
                x={LEFT_PAD - 6}
                y={y + 3}
                fontSize={10}
                textAnchor="end"
                fill="var(--ink-faint)"
                fontFamily="var(--font-mono)"
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* Stacked bars */}
        {data.map((point, i) => {
          const cx = LEFT_PAD + slot * (i + 0.5);
          let stackTop = TOP_PAD + chartH;
          return (
            <g key={i}>
              {point.values.map((v, si) => {
                const seg = series[si];
                if (!seg || v <= 0) return null;
                const segH = (v / maxSum) * chartH;
                stackTop -= segH;
                const y = stackTop;
                return (
                  <rect
                    key={si}
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={segH}
                    fill={seg.color}
                    rx={2}
                  />
                );
              })}
              {/* X label */}
              <text
                x={cx}
                y={TOP_PAD + chartH + 14}
                fontSize={10}
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontFamily="var(--font-mono)"
              >
                {point.label}
              </text>
            </g>
          );
        })}

        {/* Now marker */}
        {typeof nowIndex === 'number' && nowIndex >= 0 && nowIndex < n && (
          <g>
            <line
              x1={LEFT_PAD + slot * (nowIndex + 0.5)}
              y1={TOP_PAD - 12}
              x2={LEFT_PAD + slot * (nowIndex + 0.5)}
              y2={TOP_PAD + chartH}
              stroke="var(--ink-muted)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <text
              x={LEFT_PAD + slot * (nowIndex + 0.5)}
              y={TOP_PAD - 4}
              fontSize={11}
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontFamily="var(--font-sans)"
            >
              {nowLabel}
            </text>
          </g>
        )}
      </svg>

      {legend && (
        <div className={styles.legend}>
          {series.map((s) => (
            <span key={s.name}>
              <span className={styles.legendDot} style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
