"use client";
import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { BrandStripes } from "@/shared/ui/BrandStripes";
import styles from "./HeroPageBanner.module.scss";

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 14h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export function HeroPageBanner() {
  return (
    <section className={styles.hero} aria-labelledby="hpb-h1">
      {/* Video fills behind, like BannerStage but height is content-driven */}
      <video
        className={styles.video}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={asset("/videos/hero/theater-poster.jpg")}
        aria-hidden="true"
      >
        <source
          src={asset("/videos/hero/theater-mobile.mp4")}
          media="(max-width: 720px)"
          type="video/mp4"
        />
        <source src={asset("/videos/hero/theater-desktop.mp4")} type="video/mp4" />
      </video>
      <div className={styles.scrim} aria-hidden="true" />

      <BrandStripes variant="accent" size={110} className={styles.decor} />
      <div className={styles.inner}>
        <div className={styles.left}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Производство в Березино с 2008
          </p>
          <h1 id="hpb-h1" className={styles.title}>
            Мебель для залов,<br />
            офисов и домов
          </h1>
          <p className={styles.lede}>
            Театральные кресла по госзаказу, корпусная мебель
            и мебель для спальни под индивидуальные размеры.
          </p>
        </div>

        <div className={styles.right}>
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
          <Link href="/contacts/" className={styles.cta}>
            Запросить
            <ArrowIcon variant="chevron" direction="right" size="0.85em" />
          </Link>
        </div>
      </div>

    </section>
  );
}
