import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import styles from './PasswordInput.module.scss';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> {
  value: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
}

const EyeOpen = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeClosed = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
    <path d="M17.94 17.94A10 10 0 0112 19c-6.5 0-10-7-10-7a19 19 0 014.15-5.35M9.9 4.24A9 9 0 0112 5c6.5 0 10 7 10 7a19 19 0 01-2.16 3.19M6.71 6.71l10.58 10.58M1 1l22 22" />
  </svg>
);

/**
 * PasswordInput — bare control fork for control-plane.
 * Renders .wrap + <input> + eye-toggle only.
 * label / hint / error text are handled by FormField wrapper.
 * `error` prop controls wrapError CSS class (red border).
 */
export function PasswordInput({
  value,
  label,
  hint,
  error,
  required,
  id,
  className = '',
  autoComplete = 'off',
  ...rest
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [reveal, setReveal] = useState(false);

  return (
    <div
      className={[styles.wrap, error && styles.wrapError, className].filter(Boolean).join(' ')}
      data-error={error ? true : undefined}
    >
      <input
        id={inputId}
        type={reveal ? 'text' : 'password'}
        className={styles.input}
        value={value}
        required={required}
        autoComplete={autoComplete}
        data-lpignore="true"
        data-1p-ignore="true"
        {...rest}
      />
      <button
        type="button"
        className={styles.reveal}
        onClick={() => setReveal((v) => !v)}
        aria-label={reveal ? 'Скрыть пароль' : 'Показать пароль'}
        data-nohover
        tabIndex={-1}
      >
        {reveal ? <EyeClosed /> : <EyeOpen />}
      </button>
    </div>
  );
}
