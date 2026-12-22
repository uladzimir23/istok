import type { ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import styles from './UserPill.module.scss';

interface UserPillProps {
  name: string;
  meta?: ReactNode;
  avatarSrc?: string | null;
  className?: string;
}

// brand-lab .user-pill — pill с аватаркой + именем + monospace tenant meta.
export function UserPill({ name, meta, avatarSrc, className = '' }: UserPillProps) {
  return (
    <span className={`${styles.pill} ${className}`}>
      <Avatar size="xs" name={name} src={avatarSrc} />
      <span className={styles.name}>{name}</span>
      {meta && <small className={styles.meta}>{meta}</small>}
    </span>
  );
}
