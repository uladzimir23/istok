import styles from './PasswordStrength.module.scss';

type Level = 'none' | 'weak' | 'medium' | 'strong' | 'fort';

interface Result {
  level: Level;
  label: string;
  hint: string;
}

export function strengthOf(pw: string): Result {
  if (!pw) return { level: 'none', label: '—', hint: 'min 12 · буквы + цифры + символ' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 'weak', label: 'Weak', hint: 'добавь длину и цифры' };
  if (score === 2) return { level: 'medium', label: 'Medium', hint: 'добавь заглавные и символ' };
  if (score === 3) return { level: 'strong', label: 'Strong', hint: 'отлично, можно ещё длиннее' };
  return { level: 'fort', label: 'Fortress', hint: 'crypto-grade' };
}

interface PasswordStrengthProps {
  password: string;
  className?: string;
}

// brand-lab .pwd canon — 4 сегмента + label + hint mono uppercase.
export function PasswordStrength({ password, className = '' }: PasswordStrengthProps) {
  const s = strengthOf(password);
  return (
    <div className={`${styles.pwd} ${className}`} data-strength={s.level}>
      <div className={styles.bar}>
        <span className={styles.seg} />
        <span className={styles.seg} />
        <span className={styles.seg} />
        <span className={styles.seg} />
      </div>
      <div className={styles.meta}>
        <span>{s.hint}</span>
        <b>{s.label}</b>
      </div>
    </div>
  );
}
