import type { ReactNode } from 'react';
import { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import styles from './Charts.module.scss';

export interface LinePoint {
  t: number | string | Date;
  v: number;
}

export interface LineChartProps {
  data: LinePoint[];
  title?: ReactNode;
  tag?: ReactNode;
  legend?: string;
  legendMeta?: string;
  color?: string;
  height?: number;
  gridLines?: number;
  yMin?: number;
  yMax?: number;
  emptyMessage?: string;
}

function fmtTick(t: number | string | Date): string {
  if (t instanceof Date) return t.toISOString().slice(11, 16);
  if (typeof t === 'number') {
    const d = new Date(t);
    return d.toISOString().slice(11, 16);
  }
  return String(t);
}

export function LineChart({
  data,
  title,
  tag,
  legend,
  legendMeta,
  color = 'var(--accent)',
  height = 220,
  yMin,
  yMax,
  emptyMessage = 'no data',
}: LineChartProps) {
  const gid = useId().replace(/:/g, '');
  const total = data.length;

  if (total === 0) {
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

  const rows = data.map((d) => ({ x: fmtTick(d.t), y: d.v, raw: d.t }));
  const tickInterval = Math.max(0, Math.floor(total / 6) - 1);

  return (
    <div className={styles.wrap}>
      {(title || tag) && (
        <div className={styles.header}>
          {title && <h4 className={styles.title}>{title}</h4>}
          {tag && <span className={styles.tag}>{tag}</span>}
        </div>
      )}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 12, right: 6, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id={`line-area-${gid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.32} />
                <stop offset="100%" stopColor={color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="x"
              interval={tickInterval}
              tickLine={false}
              axisLine={false}
              stroke="var(--ink-faint)"
              tick={{ fontSize: 10, fontFamily: 'var(--font-mono)' }}
            />
            <YAxis
              domain={[yMin ?? 'auto', yMax ?? 'auto']}
              tickLine={false}
              axisLine={false}
              stroke="var(--ink-faint)"
              width={34}
              tick={{ fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickCount={5}
            />
            <Tooltip
              cursor={{ stroke: 'var(--ink-faint)', strokeDasharray: '3 3' }}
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
              labelStyle={{ color: 'var(--ink-muted)', fontSize: 10, marginBottom: 2 }}
              formatter={(value) => [value, legend ?? 'value']}
            />
            <Area
              type="monotone"
              dataKey="y"
              stroke={color}
              strokeWidth={2.2}
              fill={`url(#line-area-${gid})`}
              activeDot={{ r: 4, fill: color, stroke: 'var(--card)', strokeWidth: 2 }}
              dot={false}
              isAnimationActive
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {(legend || legendMeta) && (
        <div className={styles.legend}>
          {legend && (
            <span>
              <span className={styles.legendDot} style={{ background: color }} />
              {legend}
            </span>
          )}
          {legendMeta && <span style={{ color: 'var(--ink-faint)' }}>{legendMeta}</span>}
        </div>
      )}
    </div>
  );
}
