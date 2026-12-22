import { useState, type ReactNode } from 'react';
import styles from './Copyable.module.scss';

interface CopyableProps {
  value: string;
  children?: ReactNode;
  className?: string;
  ariaLabel?: string;
}

// brand-lab .copyable — mono-inline value + copy-icon-btn справа.
export function Copyable({ value, children, className = '', ariaLabel = 'copy' }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // no-op if clipboard denied
    }
  };

  return (
    <div className={`${styles.copyable} ${className}`} data-copied={copied || undefined}>
      <span className={styles.value}>{children ?? value}</span>
      <button
        type="button"
        className={styles.btn}
        onClick={onCopy}
        aria-label={copied ? 'copied' : ariaLabel}
      >
        <span className={styles.icon} aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className={styles.iconIdle}>
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className={styles.iconOk}>
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
      </button>
    </div>
  );
}
