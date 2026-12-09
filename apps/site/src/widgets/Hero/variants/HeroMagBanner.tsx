"use client";
import Link from "next/link";
import { BannerStage } from "./banner/BannerStage";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./HeroMagBanner.module.scss";

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 14h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export function HeroMagBanner() {
  return (
    <section className={styles.hero} aria-labelledby="hmb-h1">
      <BannerStage ratio="fullscreen" scrim="heavy">
        <div className={styles.inner}>

          <header className={styles.masthead} aria-hidden="true">
            <span>VOL. 18 — 2026</span>
            <span className={styles.sep}>·</span>
            <span>МИНСК · БЕРЕЗИНО</span>
            <span className={styles.sep}>·</span>
            <span>EST. 2008</span>
          </header>

          <div className={styles.content}>
            <h1 id="hmb-h1" className={styles.title}>
              <span className={styles.titleLine}>МЕБЕЛЬ</span>
              <span className={styles.titleLine}>
                ДЛЯ&nbsp;<em className={styles.italic}>залов</em>
              </span>
              <span className={styles.titleLine}>
                И&nbsp;<em className={styles.italic}>домов</em>
              </span>
            </h1>

            <aside className={styles.column}>
              <p className={styles.lede}>
                «Исток-Мебель» — фабрика полного цикла в Березино.
                Театральные кресла по госзаказу, корпусная мебель
                и мебель для спальни под индивидуальные размеры.
              </p>
              <p className={styles.byline}>
                <span className={styles.bylineLabel}>фабрика —</span>
                <strong className={styles.bylineValue}>Минская обл., Березино</strong>
              </p>
            </aside>
          </div>

          <div className={styles.foot}>
            <div className={styles.footBtns}>
              <Link href="/katalog/" className={styles.cta}>
                Перейти в каталог
                <ArrowIcon variant="chevron" direction="right" size="0.85em" />
              </Link>
              <a
                href="/documents/catalogs/catalog.pdf"
                className={styles.pdfBtn}
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                <DownloadIcon />
                Каталог PDF
              </a>
            </div>
            <span className={styles.scrollCue} aria-hidden="true">
              <ArrowIcon variant="chevron" direction="down" size="0.8em" />
              scroll
            </span>
          </div>

        </div>
      </BannerStage>
    </section>
  );
}
