import { Logo } from '../../../primitives/Logo/Logo.tsx';
import styles from './Brand.module.scss';

export interface BrandProps {
  collapsed: boolean;
}

/**
 * Brand — logo + name/version (ADR-055 Phase B).
 *
 * Toggle moved to Footer. In rail (collapsed=true, peek=false) только логотип
 * центрирован — текст скрывается CSS'ом через AppSidebar [data-collapsed]:not([data-peek]).
 */
export function Brand({ collapsed }: BrandProps) {
  return (
    <div className={styles.brand} data-nohover>
      <Logo size={32} className={styles.logo} />
      <div className={styles.text}>
        <div className={styles.name}>UA · MCP</div>
        <span className={styles.sub}>v26.10.06</span>
      </div>
    </div>
  );
}
