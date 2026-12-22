import styles from './Pagination.module.scss';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  siblings?: number;
  className?: string;
}

// brand-lab .pagination canon — inline mono-btn с prev/next + numbered pages.
export function Pagination({
  page,
  totalPages,
  onChange,
  siblings = 1,
  className = '',
}: PaginationProps) {
  const pages = generatePageRange(page, totalPages, siblings);

  return (
    <nav className={`${styles.pagination} ${className}`} aria-label="Pagination">
      <button
        type="button"
        className={styles.btn}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        ‹
      </button>
      {pages.map((p, i) =>
        typeof p === 'number' ? (
          <button
            key={i}
            type="button"
            className={`${styles.btn} ${p === page ? styles.active : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ) : (
          <span key={i} className={styles.ellipsis}>…</span>
        ),
      )}
      <button
        type="button"
        className={styles.btn}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}

function generatePageRange(page: number, total: number, sib: number): (number | 'gap')[] {
  const range: (number | 'gap')[] = [];
  const start = Math.max(2, page - sib);
  const end = Math.min(total - 1, page + sib);
  range.push(1);
  if (start > 2) range.push('gap');
  for (let i = start; i <= end; i++) range.push(i);
  if (end < total - 1) range.push('gap');
  if (total > 1) range.push(total);
  return range;
}
