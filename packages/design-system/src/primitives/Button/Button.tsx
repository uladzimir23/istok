// Button — control-plane local fork.
// Keeps DS API shape (variant/size/block/loading/success/successLabel).
// Modern visuals: --ease-io timing, blue-tint hover for primary/outline/ghost,
// press scale(0.98), uniform shadow + focus-ring.

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.scss';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'link' | 'secondary';
type Size = 'sm' | 'md' | 'lg' | 'icon';

/**
 * Hint picked per icon so hover animation reads semantically.
 *   back       — slide-left + settle (regressive)
 *   forward    — slide-right + settle (progressive, default for `+→` CTAs)
 *   add        — rotate 90° then back (plus → momentary x → plus)
 *   refresh    — single 360° rotation
 *   play       — slide-right nudge
 *   pause      — scale pulse
 *   edit       — tilt wiggle
 *   destructive— horizontal shake (warning)
 *   bump       — default scale(0.9) → scale(1.1) → settle (used when hint is omitted)
 */
export type ButtonIconHint =
  | 'back' | 'forward' | 'add' | 'refresh'
  | 'play' | 'pause' | 'edit' | 'destructive' | 'bump';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
  /** Short success state (ok-tint + ✓ overlay). Managed by consumer. */
  success?: boolean;
  /** Text shown in success state. Default: 'Готово'. */
  successLabel?: ReactNode;
  /** Semantic hint for the icon hover animation (see ButtonIconHint). */
  iconHint?: ButtonIconHint;
  children?: ReactNode;
}

const variantClass: Record<Variant, string> = {
  primary:   styles.btnPrimary,
  accent:    styles.btnAccent,
  outline:   styles.btnOutline,
  secondary: styles.btnOutline, // legacy alias
  ghost:     styles.btnGhost,
  danger:    styles.btnDanger,
  link:      styles.btnLink,
};

const sizeClass: Record<Size, string | false> = {
  sm:   styles.btnSm,
  md:   false,
  lg:   styles.btnLg,
  icon: styles.btnIcon,
};

export function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  success = false,
  successLabel = 'Готово',
  iconHint,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const cls = [
    styles.btn,
    variantClass[variant],
    sizeClass[size] || '',
    block && styles.btnBlock,
    loading && styles.btnLoading,
    success && styles.btnSuccess,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={cls}
      disabled={disabled || loading}
      data-success={success || undefined}
      data-icon={iconHint}
      data-nohover
      {...rest}
    >
      {children}
      {success && (
        <span className={styles.btnSuccessOverlay} aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
            <path d="M20 6L9 17l-5-5" />
          </svg>
          {successLabel}
        </span>
      )}
    </button>
  );
}

interface ButtonSplitProps {
  children: ReactNode;
  className?: string;
}
export function ButtonSplit({ children, className = '' }: ButtonSplitProps) {
  return <div className={`${styles.btnSplit} ${className}`}>{children}</div>;
}
