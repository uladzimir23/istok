"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductSection, ProductSize } from "@/entities/product";
import styles from "./ProductTabs.module.scss";

interface Props {
  sections: ProductSection[];
  materials: string[];
  sizes: ProductSize[];
  options: string[];
}

function parseMat(m: string): { label: string; value: string } | null {
  const i = m.indexOf(":");
  if (i === -1) return null;
  return { label: m.slice(0, i).trim(), value: m.slice(i + 1).trim() };
}

export function ProductTabs({ sections, materials, sizes, options }: Props) {
  const tabs: Array<{ id: string; label: string }> = [];
  if (sections.length > 0) tabs.push({ id: "model", label: "О модели" });
  if (materials.length > 0 || sizes.length > 0) tabs.push({ id: "specs", label: "Характеристики" });
  if (options.length > 0) tabs.push({ id: "options", label: "Опции" });

  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "");
  // visibleTab lags behind activeTab by one fade-out cycle
  const [visibleTab, setVisibleTab] = useState(tabs[0]?.id ?? "");
  const [fading, setFading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);

  const switchTab = (id: string) => {
    if (id === activeTab) return;
    setActiveTab(id);
    setFading(true);
  };

  // After fade-out completes, swap content and fade in
  useEffect(() => {
    if (!fading) return;
    const t = setTimeout(() => {
      setVisibleTab(activeTab);
      setFading(false);
    }, 160);
    return () => clearTimeout(t);
  }, [fading, activeTab]);

  // Measure height once new content is rendered
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => setHeight(el.scrollHeight));
    return () => cancelAnimationFrame(raf);
  }, [visibleTab]);

  if (tabs.length === 0) return null;

  return (
    <div className={styles.wrap}>
      <div className={styles.nav} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`${styles.tab}${activeTab === tab.id ? ` ${styles.tabActive}` : ""}`}
            onClick={() => switchTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Height animator */}
      <div
        className={styles.animator}
        style={height !== undefined ? { height } : undefined}
      >
        <div
          key={visibleTab}
          ref={contentRef}
          className={`${styles.content}${fading ? ` ${styles.contentFading}` : ""}`}
          role="tabpanel"
          id={`tabpanel-${visibleTab}`}
          aria-labelledby={`tab-${visibleTab}`}
        >
          {visibleTab === "model" && sections.map((s, i) => (
            <div key={i} className={styles.section}>
              <h3 className={styles.sectionTitle}>{s.title}</h3>
              <p className={styles.sectionBody}>{s.body}</p>
            </div>
          ))}

          {visibleTab === "specs" && (
            <table className={styles.specsTable}>
              <thead className={styles.specsHead}>
                <tr>
                  <th scope="col">Характеристика</th>
                  <th scope="col">Значение</th>
                </tr>
              </thead>
              <tbody>
                {sizes[0] && (
                  <tr>
                    <td>Габариты (Ш × Г × В)</td>
                    <td>{sizes[0].totalDimensions.length} × {sizes[0].totalDimensions.width} × {sizes[0].totalDimensions.height} мм</td>
                  </tr>
                )}
                {materials
                  .map((m) => parseMat(m))
                  .filter((p): p is { label: string; value: string } => p !== null)
                  .map(({ label, value }) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td>{value}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {visibleTab === "options" && (
            <ul className={styles.optionsList}>
              {options.map((o) => <li key={o}>{o}</li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
