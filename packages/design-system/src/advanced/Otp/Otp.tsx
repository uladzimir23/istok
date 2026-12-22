import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import styles from './Otp.module.scss';

interface OtpProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  status?: 'default' | 'error' | 'success';
  ariaLabel?: string;
}

// brand-lab .otp — 6-digit code с auto-forward focus и paste-full-support.
export function Otp({
  length = 6,
  value,
  onChange,
  onComplete,
  status = 'default',
  ariaLabel = 'OTP code',
}: OtpProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const setDigit = (i: number, d: string) => {
    const digits = value.padEnd(length, ' ').split('');
    digits[i] = d;
    const next = digits.join('').replace(/\s/g, '');
    onChange(next);
    if (d && i < length - 1) inputs.current[i + 1]?.focus();
    if (next.length === length) onComplete?.(next);
  };

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !(e.target as HTMLInputElement).value && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const t = e.clipboardData.getData('text').replace(/\D/g, '');
    if (t.length === length) {
      e.preventDefault();
      onChange(t);
      inputs.current[length - 1]?.focus();
      onComplete?.(t);
    }
  };

  return (
    <div className={`${styles.otp} ${status === 'error' ? styles.error : status === 'success' ? styles.success : ''}`}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ''}
          onChange={(e) => setDigit(i, e.target.value.replace(/\D/g, ''))}
          onKeyDown={onKeyDown(i)}
          onPaste={i === 0 ? onPaste : undefined}
          aria-label={`${ariaLabel} digit ${i + 1}`}
        />
      ))}
    </div>
  );
}
