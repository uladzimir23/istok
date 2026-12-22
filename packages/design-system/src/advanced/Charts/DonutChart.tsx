import type { ReactNode } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import styles from './Charts.module.scss';

export interface DonutSegment {
  label: string;
  v: number;
  color: string;
}

export interface DonutChartProps {
  data: DonutSegment[];
  title?: ReactNode;
  tag?: ReactNode;
  centerValue?: ReactNode;
  centerLabel?: ReactNode;
  legend?: boolean;
  emptyMessage?: string;
  size?: number;
}

export function DonutChart({
  data,
  title,
  tag,
  centerValue,
  centerLabel,
  legend = true,
  emptyMessage = 'no data',
  size = 180,
}: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.v, 0);

  if (total <= 0 || data.length === 0) {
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

  const rows = data.map((d) => ({ name: d.label, value: d.v, color: d.color }));
  const outer = size / 2;
  const inner = outer - 14;

  return (
    <div className={styles.donutWrap}>
      {(title || tag) && (
        <div className={styles.header}>
          {title && <h4 className={styles.title}>{title}</h4>}
          {tag && <span className={styles.tag}>{tag}</span>}
        </div>
      )}
      <div style={{ position: 'relative', width: '100%', height: size, margin: '4px 0' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              contentStyle={{
                background: 'var(--card)',
                border: '1px solid var(--hairline)',
                borderRadius: 'var(--radius-md)',
                padding: '6px 10px',
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                color: 'var(--ink-strong)',
                boxShadow: '0 4px 14px -4px rgba(0,0,0,0.1)',
              }}
              formatter={(value, name) => {
                const n = Number(value);
                return [`${n} · ${Math.round((n / total) * 100)}%`, String(name)];
              }}
            />
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              innerRadius={inner}
              outerRadius={outer}
              paddingAngle={rows.length > 1 ? 2 : 0}
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive
              animationDuration={600}
            >
              {rows.map((r, i) => (
                <Cell key={i} fill={r.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {(centerValue || centerLabel) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            {centerValue && <span className={styles.donutValue}>{centerValue}</span>}
            {centerLabel && <span className={styles.donutLabel}>{centerLabel}</span>}
          </div>
        )}
      </div>
      {legend && (
        <ul className={styles.donutLegend}>
          {data.map((s) => (
            <li key={s.label}>
              <span className={styles.legendDot} style={{ background: s.color }} />
              <span className={styles.donutLegendLabel}>{s.label}</span>
              <span className={styles.donutLegendValue}>
                {s.v}
                <span className={styles.donutLegendPct}>{Math.round((s.v / total) * 100)}%</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
