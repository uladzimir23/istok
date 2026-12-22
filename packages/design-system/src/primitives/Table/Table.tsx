import type { ReactNode } from 'react';
import styles from './Table.module.scss';

export type SortDir = 'asc' | 'desc' | null;

interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  width?: string;
  className?: string;
  /** Sortable column. Passes current dir + onClick через parent. */
  sortable?: boolean;
  /**
   * Метка для mobile card-layout (<768). header может быть ReactNode
   * (icon/badge), label должен быть строкой. Fallback = key. '' = скрыть.
   */
  mobileLabel?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyState?: ReactNode;
  /** Показать header, footer в общей рамке */
  wrap?: boolean;
  footer?: ReactNode;
  /** Row selection state (по rowKey) */
  selectedKeys?: Set<string>;
  onRowClick?: (row: T) => void;
  /** Sort state — если задано, header колонки с sortable=true покажет стрелку */
  sortBy?: string | null;
  sortDir?: SortDir;
  onSort?: (columnKey: string) => void;
}

const SortIcon = ({ dir }: { dir: SortDir }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    className={styles.sortIcon}
    aria-hidden="true"
  >
    {dir === 'asc' && <path d="M7 14l5-5 5 5" />}
    {dir === 'desc' && <path d="M7 10l5 5 5-5" />}
    {dir == null && (
      <>
        <path d="M7 10l5-5 5 5" opacity="0.4" />
        <path d="M7 14l5 5 5-5" opacity="0.4" />
      </>
    )}
  </svg>
);

export function Table<T>({
  columns,
  rows,
  rowKey,
  emptyState,
  wrap = false,
  footer,
  selectedKeys,
  onRowClick,
  sortBy,
  sortDir,
  onSort,
}: TableProps<T>) {
  const inner = rows.length === 0 ? (
    <div className={styles.empty}>{emptyState ?? 'Нет записей'}</div>
  ) : (
    <table className={styles.table}>
      <thead>
        <tr>
          {columns.map((col) => {
            const isSorted = sortBy === col.key;
            return (
              <th
                key={col.key}
                className={`${styles.th} ${col.className ?? ''}`}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className={styles.sortBtn}
                    onClick={() => onSort?.(col.key)}
                    aria-sort={
                      isSorted
                        ? sortDir === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                  >
                    {col.header}
                    <SortIcon dir={isSorted ? sortDir ?? null : null} />
                  </button>
                ) : (
                  col.header
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const key = rowKey(row);
          const selected = selectedKeys?.has(key);
          return (
            <tr
              key={key}
              className={`${styles.tr} ${selected ? styles.selected : ''} ${onRowClick ? styles.clickable : ''}`}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`${styles.td} ${col.className ?? ''}`}
                  data-mobile-label={col.mobileLabel ?? col.key}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  if (!wrap && !footer) return inner;
  return (
    <div className={styles.wrap}>
      <div className={styles.scroll}>{inner}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

// ─── Bulk toolbar (brand-lab .bulk-toolbar canon) ─────────────────
interface BulkToolbarProps {
  count: number;
  onClear: () => void;
  actions?: ReactNode;
  className?: string;
}

export function BulkToolbar({ count, onClear, actions, className = '' }: BulkToolbarProps) {
  if (count === 0) return null;
  return (
    <div className={`${styles.bulkToolbar} ${className}`}>
      <span className={styles.bulkCount}>{count} selected</span>
      <span className={styles.bulkDivider} />
      {actions && <div className={styles.bulkActions}>{actions}</div>}
      <button
        type="button"
        className={styles.bulkClose}
        onClick={onClear}
        aria-label="Clear selection"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
