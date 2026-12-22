import { useMemo, useState, type ReactNode } from 'react';
import styles from './DataTable.module.scss';

export type SortDir = 'asc' | 'desc';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  sortable?: boolean;
  sortAccessor?: (row: T) => string | number | Date;
  numeric?: boolean;
  className?: string;
  width?: string;
  /**
   * Текст-метка для mobile card-layout (<768px). Header может быть
   * ReactNode (иконка/badge), а label должен быть строкой. Если не задан —
   * используется key. Если явно '' — колонка рендерится без label.
   */
  mobileLabel?: string;
}

export interface BulkAction<T> {
  label: string;
  icon?: ReactNode;
  tone?: 'default' | 'danger';
  onRun: (selectedRows: T[]) => void;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  bulkActions?: BulkAction<T>[];
  defaultSort?: { key: string; dir: SortDir };
  pageSize?: number;
  emptyState?: ReactNode;
  actionsRender?: (row: T) => ReactNode;
  /** ADR-037: click на body строки → open detail. Клики по checkbox/actions не пробрасываются. */
  onRowClick?: (row: T) => void;
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
function IconCheck() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={3}>
      <path d="M4 10l4 4 8-8" />
    </svg>
  );
}
function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function DataTable<T>(props: DataTableProps<T>) {
  const {
    rows,
    columns,
    rowKey,
    selectable = false,
    bulkActions = [],
    defaultSort,
    pageSize = 10,
    emptyState = 'No rows',
    actionsRender,
    onRowClick,
  } = props;

  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(defaultSort ?? null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col || !col.sortAccessor) return rows;
    const arr = [...rows];
    arr.sort((a, b) => {
      const va = col.sortAccessor!(a);
      const vb = col.sortAccessor!(b);
      if (va === vb) return 0;
      const asc = va < vb ? -1 : 1;
      return sort.dir === 'asc' ? asc : -asc;
    });
    return arr;
  }, [rows, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const pageStart = (clampedPage - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, sortedRows.length);
  const pageRows = sortedRows.slice(pageStart, pageEnd);

  const toggleSort = (key: string) => {
    if (!sort || sort.key !== key) {
      setSort({ key, dir: 'asc' });
    } else if (sort.dir === 'asc') {
      setSort({ key, dir: 'desc' });
    } else {
      setSort(null);
    }
  };

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(rowKey(r)));
  const somePageSelected = pageRows.some((r) => selected.has(rowKey(r)));
  const toggleAllPage = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageRows.forEach((r) => next.delete(rowKey(r)));
      } else {
        pageRows.forEach((r) => next.add(rowKey(r)));
      }
      return next;
    });
  };

  const selectedRows = useMemo(
    () => rows.filter((r) => selected.has(rowKey(r))),
    [rows, selected, rowKey],
  );
  const clearSelection = () => setSelected(new Set());

  const showBulk = selectable && selectedRows.length > 0 && bulkActions.length > 0;

  return (
    <div className={styles.wrap}>
      {showBulk && (
        <div className={styles.bulkToolbar} role="toolbar" aria-label="Bulk actions">
          <span className={styles.bulkCount}>{selectedRows.length} selected</span>
          <div className={styles.bulkDivider} />
          <div className={styles.bulkActions}>
            {bulkActions.map((a) => (
              <button
                key={a.label}
                type="button"
                className={styles.bulkBtn}
                data-tone={a.tone === 'danger' ? 'danger' : undefined}
                onClick={() => a.onRun(selectedRows)}
                data-nohover
              >
                {a.icon}
                {a.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.bulkClose}
            onClick={clearSelection}
            aria-label="Clear selection"
            data-nohover
          >
            <IconClose />
          </button>
        </div>
      )}

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {selectable && (
                <th className={styles.checkCol}>
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = !allPageSelected && somePageSelected;
                      }}
                      onChange={toggleAllPage}
                      aria-label="Select all on page"
                    />
                    <span className={styles.checkBox}>
                      <IconCheck />
                    </span>
                  </label>
                </th>
              )}
              {columns.map((c) => {
                const active = sort?.key === c.key;
                const dir = active ? sort!.dir : 'asc';
                return (
                  <th
                    key={c.key}
                    className={[c.numeric ? styles.numeric : '', c.className || '']
                      .filter(Boolean)
                      .join(' ')}
                    style={c.width ? { width: c.width } : undefined}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        className={styles.sortBtn}
                        onClick={() => toggleSort(c.key)}
                        data-active={active || undefined}
                        data-dir={active ? dir : undefined}
                        data-nohover
                      >
                        {c.header}
                        <span className={styles.sortIcon}>
                          <IconChevronDown />
                        </span>
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
              {actionsRender && <th className={styles.actionsCol} />}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0) + (actionsRender ? 1 : 0)}
                  className={styles.empty}
                >
                  {emptyState}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const id = rowKey(row);
                const isSelected = selected.has(id);
                return (
                  <tr
                    key={id}
                    data-selected={isSelected || undefined}
                    data-clickable={onRowClick ? true : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    style={onRowClick ? { cursor: 'pointer' } : undefined}
                  >
                    {selectable && (
                      <td
                        className={styles.checkCol}
                        data-mobile-label=""
                        onClick={onRowClick ? (e) => e.stopPropagation() : undefined}
                      >
                        <label className={styles.check}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRow(id)}
                            aria-label="Select row"
                          />
                          <span className={styles.checkBox}>
                            <IconCheck />
                          </span>
                        </label>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={[c.numeric ? styles.numeric : '', c.className || '']
                          .filter(Boolean)
                          .join(' ')}
                        data-mobile-label={c.mobileLabel ?? c.key}
                      >
                        {c.render(row)}
                      </td>
                    ))}
                    {actionsRender && (
                      <td
                        className={styles.actionsCol}
                        data-mobile-label=""
                        onClick={onRowClick ? (e) => e.stopPropagation() : undefined}
                      >
                        {actionsRender(row)}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {sortedRows.length > 0 && (
        <div className={styles.footer}>
          <div>
            {pageStart + 1}–{pageEnd} of {sortedRows.length}
          </div>
          <div className={styles.pagination}>
            <button
              type="button"
              className={styles.pageBtn}
              disabled={clampedPage === 1}
              onClick={() => setPage(clampedPage - 1)}
              aria-label="Previous page"
              data-nohover
            >
              ‹
            </button>
            {pageNumbers(clampedPage, totalPages).map((n, i) =>
              n === '…' ? (
                <span key={`e${i}`} className={styles.pageBtn} aria-hidden style={{ border: 0 }}>
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={styles.pageBtn}
                  data-active={n === clampedPage || undefined}
                  onClick={() => setPage(n as number)}
                  data-nohover
                >
                  {n}
                </button>
              ),
            )}
            <button
              type="button"
              className={styles.pageBtn}
              disabled={clampedPage === totalPages}
              onClick={() => setPage(clampedPage + 1)}
              aria-label="Next page"
              data-nohover
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact pagination: 1 … N-1 N N+1 … Last
function pageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const arr: (number | '…')[] = [1];
  if (current > 3) arr.push('…');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) arr.push(i);
  if (current < total - 2) arr.push('…');
  arr.push(total);
  return arr;
}
