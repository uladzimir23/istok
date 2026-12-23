import type { ReactNode } from "react";
import styles from "./Hero.module.scss";

export interface HeroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  art?: ReactNode;
  className?: string;
}

export function Hero({ eyebrow, title, meta, actions, art, className }: HeroProps) {
  return (
    <section className={`${styles.hero} ${className ?? ""}`}>
      {art && <div className={styles.art} aria-hidden>{art}</div>}
      <div className={styles.body}>
        {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
        <h1 className={styles.title}>{title}</h1>
        {meta && <div className={styles.meta}>{meta}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}
