import { useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import styles from './Avatar.module.scss';

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps extends ComponentPropsWithoutRef<'div'> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: Size;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Avatar({ src, alt, name, size = 'md', className = '', ...rest }: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const showImg = src && !imgError;

  return (
    <div
      className={`${styles.avatar} ${className}`}
      data-size={size}
      aria-label={name || alt}
      {...rest}
    >
      {showImg ? (
        <img
          className={styles.image}
          src={src}
          alt={alt || name || ''}
          onError={() => setImgError(true)}
        />
      ) : name ? (
        getInitials(name)
      ) : (
        '?'
      )}
    </div>
  );
}

export function AvatarStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}
