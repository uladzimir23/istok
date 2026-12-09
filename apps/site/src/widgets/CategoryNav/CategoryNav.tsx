"use client";

import { useEffect, useState } from "react";
import styles from "./CategoryNav.module.scss";

export interface CategoryNavTab {
  id: string;
  label: string;
  count: number;
}

interface Props {
  tabs: CategoryNavTab[];
  eyebrow?: string;
}

export function CategoryNav({ tabs, eyebrow = "Раздел" }: Props) {
  const [active, setActive] = useState<string | null>(tabs[0]?.id ?? null);

  useEffect(() => {
    const sections = tabs
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [tabs]);

  return (
    <div className={styles.wrap}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <nav className={styles.tabs} aria-label="Навигация по разделам">
        {tabs.map(({ id, label, count }) => (
          <a
            key={id}
            href={`#${id}`}
            className={`${styles.tab} ${active === id ? styles.tabActive : ""}`}
          >
            <span className={styles.tabLabel}>{label}</span>
            {count > 0 && (
              <span className={styles.tabCount}>{count}</span>
            )}
          </a>
        ))}
      </nav>
    </div>
  );
}

export { CategoryNav as default };
