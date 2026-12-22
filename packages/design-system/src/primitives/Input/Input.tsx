import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { useId } from 'react';
import styles from './Input.module.scss';

interface CommonProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
}

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'suffix'>,
    CommonProps {
  /** Left addon rendered inside .input-group (e.g. "https://"). */
  prefix?: ReactNode;
  /** Right addon rendered inside .input-group (e.g. "/mcp"). */
  suffix?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  required,
  prefix,
  suffix,
  id,
  className = '',
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasGroup = prefix != null || suffix != null;
  const inputCls = [styles.input, error && !hasGroup && styles.inputError, className]
    .filter(Boolean)
    .join(' ');
  const groupCls = [styles.inputGroup, error && styles.inputError].filter(Boolean).join(' ');

  if (hasGroup) {
    return (
      <span className={groupCls}>
        {prefix != null && <span className={styles.addon}>{prefix}</span>}
        <input id={inputId} className={styles.input} required={required} {...rest} />
        {suffix != null && <span className={`${styles.addon} ${styles.addonSuffix}`}>{suffix}</span>}
      </span>
    );
  }

  return (
    <span className={styles.inputWrap}>
      <input id={inputId} className={inputCls} required={required} data-lpignore="true" data-1p-ignore="true" {...rest} />
    </span>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & CommonProps;

export function Textarea({
  label,
  hint,
  error,
  required,
  id,
  className = '',
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const cls = [styles.input, styles.textarea, error && styles.inputError, className].filter(Boolean).join(' ');

  return (
    <span className={styles.inputWrap}>
      <textarea id={inputId} className={cls} required={required} {...rest} />
    </span>
  );
}
