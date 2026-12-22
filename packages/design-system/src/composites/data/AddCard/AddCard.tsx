import { type ReactNode } from 'react';
import { HiAdd } from '../../../icons/hugeicons.tsx';
import styles from './AddCard.module.scss';

export interface AddCardProps {
  title: string;
  sub?: string;
  /** Icon inside the dashed avatar square. Default: HiAdd */
  icon?: ReactNode;
  /** Absolute-positioned decorative background element (logo, big icon). */
  decor?: ReactNode;
  onClick: () => void;
  className?: string;
}

export function AddCard({ title, sub, icon, decor, onClick, className = '' }: AddCardProps) {
  return (
    <button
      type="button"
      className={`${styles.card} ${className}`}
      onClick={onClick}
    >
      <div className={styles.avatar} aria-hidden>
        {decor && <div className={styles.decor}>{decor}</div>}
        {icon ?? <HiAdd size={18} />}
      </div>
      <div className={styles.body}>
        <span className={styles.title}>{title}</span>
        {sub && <span className={styles.sub}>{sub}</span>}
      </div>
    </button>
  );
}
