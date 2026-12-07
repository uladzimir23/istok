"use client";

import { useState } from "react";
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
  tabs.push({ id: "model", label: "О модели" });
  if (materials.length > 0 || sizes.length > 0) {
    tabs.push({ id: "specs", label: "Характеристики" });
  }
  if (options.length > 0) {
    tabs.push({ id: "options", label: "Опции" });
  }

  const [activeTab, setActiveTab] = useState(tabs[0].id);

  return (
    <div className={styles.wrap}>
      <div className={styles.nav}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tab}${activeTab === tab.id ? ` ${styles.tabActive}` : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={styles.content}>
        {activeTab === "model" && (
          <>
            {sections.map((s, i) => (
              <div key={i} className={styles.section}>
                <h3 className={styles.sectionTitle}>{s.title}</h3>
                <p className={styles.sectionBody}>{s.body}</p>
              </div>
            ))}
          </>
        )}

        {activeTab === "specs" && (
          <table className={styles.specsTable}>
            <tbody>
              {sizes[0] && (
                <tr>
                  <td>Габариты (Ш × Г × В)</td>
                  <td>
                    {sizes[0].totalDimensions.length} ×{" "}
                    {sizes[0].totalDimensions.width} ×{" "}
                    {sizes[0].totalDimensions.height} мм
                  </td>
                </tr>
              )}
              {materials
                .map((m) => parseMat(m))
                .filter(
                  (p): p is { label: string; value: string } => p !== null
                )
                .map(({ label, value }) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td>{value}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {activeTab === "options" && (
          <ul className={styles.optionsList}>
            {options.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
