import type { NavGroupConfig } from '../types.ts';
import { NavItem } from '../NavItem/NavItem.tsx';
import styles from './NavSection.module.scss';

export interface NavSectionProps {
  group: NavGroupConfig;
}

/**
 * NavSection — group heading + items (ADR-055 Phase B+C).
 *
 * Head container holds BOTH heading text and divider stroke. In expanded/peek
 * heading is visible, divider hidden. In rail-mode (collapsed+!hover) heading
 * display:none, divider visible — same slot, different presentation.
 */
export function NavSection({ group }: NavSectionProps) {
  const dim = group.dim;
  return (
    <nav
      className={`${styles.section}${dim ? ` ${styles.sectionDim}` : ""}`}
      data-dim={dim || undefined}
    >
      <div className={styles.head} aria-hidden={undefined}>
        <span className={styles.heading}>{group.heading}</span>
        <span className={styles.divider} aria-hidden />
      </div>
      {group.items.map((item) => {
        const inherited = item.dim ?? dim;
        const resolved: typeof item = {
          ...item,
          color: item.color ?? group.color,
          dim: inherited,
        };
        return <NavItem key={item.to} item={resolved} />;
      })}
    </nav>
  );
}
