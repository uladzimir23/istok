"use client";
import Link from "next/link";
import { BannerStage } from "./BannerStage";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { Wordmark } from "@/shared/ui/Logo";
import styles from "./HeroBanner.module.scss";

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 14h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export function HeroBanner() {
  return (
    <section className={styles.hero} aria-labelledby="hb-h1">
      <BannerStage ratio="fullscreen" scrim="heavy">
        <div className={styles.bottom}>
          <h1 id="hb-h1" className={styles.wordmarkWrap}>
            <span className={styles.srOnly}>Исток-Мебель</span>
            <Wordmark className={styles.wordmark} />
          </h1>
          <p className={styles.tagline}>
            Кресла, корпусная мебель, мебель для спальни · Беларусь, с 2001
          </p>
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
