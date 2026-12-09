"use client";
import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { CountUp } from "@/shared/ui/CountUp";
import styles from "./HeroPageBanner.module.scss";

const STATS = [
  { value: 25,          label: "лет производства", note: "с 2001 года" },
  { raw:   "≈⅓",       label: "залов РБ",          note: "по госзаказу на кресла" },
  { raw:   "СНГ + ЕС", label: "география",         note: "поставки за пределы РБ" },
  { value: 26,          label: "моделей в каталоге",note: "кресла · корпусная · спальня" },
] as const;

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

      <div className={styles.inner}>
        <div className={styles.left}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Исток-Мебель · производство в Березино с 2008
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

      <ul className={styles.stats} aria-label="Факты о фабрике">
        {STATS.map((s, i) => (
          <li key={i} className={styles.statItem} style={{ animationDelay: `${700 + i * 100}ms` }}>
            <span className={styles.statValue}>
              {"value" in s ? (
                <CountUp to={s.value} duration={1100} />
              ) : (
                s.raw
              )}
            </span>
            <span className={styles.statLabel}>{s.label}</span>
            <span className={styles.statNote}>{s.note}</span>
          </li>
        ))}
      </ul>

    </section>
  );
}
