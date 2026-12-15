"use client";
import React from "react";
import Link from "next/link";
import { CategoryNav } from "@/widgets/CategoryNav";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./HeroAurora.module.scss";

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 14h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

interface Tab { id: string; label: string; count: number; }

interface Props {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  cta?: { label: string; href: string };
  pdf?: string;
  tabs?: Tab[];
  tabsEyebrow?: string;
}

export function HeroAurora({ eyebrow, title, description, cta, pdf, tabs, tabsEyebrow }: Props) {
  const hasTabs = tabs && tabs.length > 0;
  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-aurora-h1">
        {/* Aurora animated background */}
        <div className={styles.aurora} aria-hidden="true" />

        <div className={styles.inner}>
          <div className={styles.left}>
            {eyebrow && (
              <p className={styles.eyebrow}>
                <span className={styles.dot} aria-hidden="true" />
                {eyebrow}
              </p>
            )}
            <h1 id="hero-aurora-h1" className={styles.title}>{title}</h1>
            {description && <p className={styles.lede}>{description}</p>}
          </div>

          {(cta || pdf) && (
            <div className={styles.right}>
              {pdf && (
                <a href={pdf} className={styles.pdfBtn} download target="_blank" rel="noopener noreferrer">
                  <DownloadIcon />
                  Каталог PDF
                </a>
              )}
              {cta && (
                <Link href={cta.href} className={styles.ctaBtn}>
                  {cta.label}
                  <ArrowIcon variant="chevron" direction="right" size="0.85em" />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {hasTabs && (
        <div className={styles.tabsBar}>
          <CategoryNav tabs={tabs} eyebrow={tabsEyebrow} />
        </div>
      )}
    </>
  );
}
