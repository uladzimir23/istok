import { useState, type ReactNode } from 'react';
import styles from './CodeBlock.module.scss';

interface CodeBlockProps {
  code: string;
  language?: 'json' | 'bash' | 'yaml' | 'text';
  filename?: string;
  actions?: ReactNode;
  copyable?: boolean;
  className?: string;
  /** Ограничить высоту в px — свыше появляется скролл */
  maxHeight?: number;
}

export function CodeBlock({
  code,
  language = 'text',
  filename,
  actions,
  copyable = true,
  className = '',
  maxHeight,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // no-op
    }
  };

  return (
    <div className={`${styles.block} ${className}`} data-lang={language}>
      {(filename || actions || copyable) && (
        <div className={styles.head}>
          <span className={styles.filename}>
            {filename ?? language}
          </span>
          <span className={styles.actions}>
            {actions}
            {copyable && (
              <button
                type="button"
                className={styles.copyBtn}
                onClick={onCopy}
                aria-label="Copy code"
                data-nohover
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                    </svg>
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </span>
        </div>
      )}
      <pre
        className={styles.pre}
        style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
