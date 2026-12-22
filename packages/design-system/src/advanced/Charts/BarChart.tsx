import type { ReactNode } from 'react';
import styles from './Charts.module.scss';

export interface BarPoint {
  label: string;
  v: number;
  color?: string;
}

export interface BarChartProps {
  data: BarPoint[];
  title?: ReactNode;
  tag?: ReactNode;
  legend?: Array<{ label: string; color: string }>;
  height?: number;
  defaultColor?: string;
  emptyMessage?: string;
}

const W = 300;

export function BarChart({
  data,
  title,
  tag,
  legend,
  height = 220,
  defaultColor = 'var(--accent)',
  emptyMessage = 'no data',
}: BarChartProps) {
  if (data.length === 0) {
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

  const H = height;
  const labelSpace = 15;
  const topPad = 20;
  const chartH = H - topPad - labelSpace;

  const values = data.map((d) => d.v);
  const max = Math.max(...values, 1);

  const n = data.length;
  const slot = W / n;
  const barW = Math.min(40, slot * 0.62);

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
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={typeof title === 'string' ? title : 'chart'}
      >
        <g fill="var(--ink-muted)" fontFamily="var(--font-mono)" fontSize={9} textAnchor="middle">
          {data.map((d, i) => (
            <text key={`l${i}`} x={i * slot + slot / 2} y={H - 5}>
              {d.label}
            </text>
          ))}
        </g>
        <g className={styles.gridline} strokeDasharray="3 4">
          {[0.25, 0.5, 0.75].map((f, i) => (
            <line key={i} x1={0} y1={topPad + chartH * (1 - f)} x2={W} y2={topPad + chartH * (1 - f)} />
          ))}
        </g>
        <g>
          {data.map((d, i) => {
            const h = Math.max(2, (d.v / max) * chartH);
            const x = i * slot + (slot - barW) / 2;
            const y = topPad + chartH - h;
            return (
              <rect
                key={`b${i}`}
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={5}
                fill={d.color || defaultColor}
                className={styles.bar}
              />
            );
          })}
        </g>
      </svg>
      {legend && legend.length > 0 && (
        <div className={styles.legend}>
          {legend.map((l) => (
            <span key={l.label}>
              <span className={styles.legendDot} style={{ background: l.color }} />
              {l.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
