"use client";

import { useEffect, useRef, useState } from "react";
import { MSG } from "@/shared/lib/messages";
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

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      {dir === "right"
        ? <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      }
    </svg>
  );
}

export function CategoryNav({ tabs, eyebrow = "Раздел" }: Props) {
  const [active, setActive] = useState<string | null>(tabs[0]?.id ?? null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);
  const navRef = useRef<HTMLElement>(null);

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

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const update = () => {
      setShowLeft(el.scrollLeft > 4);
      setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!active || !navRef.current) return;
    const el = navRef.current.querySelector(`[href="#${active}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const scrollBy = (dir: "left" | "right") => {
    navRef.current?.scrollBy({ left: dir === "right" ? 160 : -160, behavior: "smooth" });
  };

  return (
    <div className={styles.wrap}>
      <nav
        ref={navRef}
        className={[
          styles.tabs,
          showLeft ? styles.fadeLeft : "",
          showRight ? styles.fadeRight : "",
        ].join(" ")}
        aria-label="Навигация по разделам"
      >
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

      {showLeft && (
        <button
          className={`${styles.arrow} ${styles.arrowLeft}`}
          onClick={() => scrollBy("left")}
          aria-label={MSG.ARIA_SCROLL_LEFT}
          tabIndex={-1}
        >
          <ChevronIcon dir="left" />
        </button>
      )}

      {showRight && (
        <button
          className={`${styles.arrow} ${styles.arrowRight}`}
          onClick={() => scrollBy("right")}
          aria-label={MSG.ARIA_SCROLL_RIGHT}
          tabIndex={-1}
        >
          <ChevronIcon dir="right" />
        </button>
      )}
    </div>
  );
}

export { CategoryNav as default };
