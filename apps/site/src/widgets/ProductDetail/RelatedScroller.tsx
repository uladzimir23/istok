"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/entities/product";
import { ProductCard } from "@/widgets/ProductCard";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./RelatedScroller.module.scss";

interface RelatedItem {
  product: Product;
  href: string;
}

interface Props {
  items: RelatedItem[];
  categoryHref: string;
  categoryLabel: string;
  ambientSrc?: string;
}

export function RelatedScroller({ items, categoryHref, categoryLabel, ambientSrc }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(`.${styles.slide}`);
    if (!card) return;
    const cardW = card.getBoundingClientRect().width;
    const trackW = track.clientWidth;
    const perPage = Math.max(1, Math.round(trackW / cardW));
    setPageCount(Math.max(1, Math.ceil(items.length / perPage)));
  }, [items.length]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(`.${styles.slide}`);
    if (!card) return;
    const cardW = card.getBoundingClientRect().width;
    const trackW = track.clientWidth;
    const perPage = Math.max(1, Math.round(trackW / cardW));
    const scrollX = track.scrollLeft;
    setPage(Math.round(scrollX / (cardW * perPage)));
    setCanPrev(scrollX > 4);
    setCanNext(scrollX + trackW < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => track.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const scrollBy = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(`.${styles.slide}`);
    if (!card) return;
    const cardW = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const trackW = track.clientWidth;
    const perPage = Math.max(1, Math.round(trackW / cardW));
    track.scrollBy({ left: dir * (cardW + gap) * perPage, behavior: "smooth" });
  };

  const goToPage = (p: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(`.${styles.slide}`);
    if (!card) return;
    const cardW = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const trackW = track.clientWidth;
    const perPage = Math.max(1, Math.round(trackW / cardW));
    track.scrollTo({ left: p * (cardW + gap) * perPage, behavior: "smooth" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); scrollBy(1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); scrollBy(-1); }
  };

  const hasAmbient = !!ambientSrc && !ambientSrc.endsWith(".svg");

  return (
    <section className={styles.related}>
      {hasAmbient && (
        <div className={styles.ambient} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.ambientImg} src={ambientSrc} alt="" />
          <div className={styles.ambientOverlay} />
        </div>
      )}

      <header className={styles.head}>
        <div className={styles.headInner}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Ещё из коллекции
          </p>
          <h2 className={styles.title}>{categoryLabel}</h2>
        </div>
        <Link href={categoryHref} className={styles.headCta}>
          Все модели
          <ArrowIcon variant="chevron" direction="right" size="0.85em" />
        </Link>
      </header>

      <div
        ref={trackRef}
        className={styles.track}
        tabIndex={0}
        role="region"
        aria-label="Карусель товаров"
        onKeyDown={onKey}
      >
        {items.map((r, i) => (
          <div key={r.product.slug} className={styles.slide}>
            <ProductCard product={r.product} href={r.href} index={i} />
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className={styles.controls}>
          <div className={styles.counter} aria-hidden="true">
            <span className={styles.counterActive}>{String(page + 1).padStart(2, "0")}</span>
            <span className={styles.counterSep}>/</span>
            <span className={styles.counterTotal}>{String(pageCount).padStart(2, "0")}</span>
          </div>

          <div className={styles.progress} role="tablist" aria-label="Страницы карусели">
            {Array.from({ length: pageCount }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === page}
                aria-label={`Страница ${i + 1} из ${pageCount}`}
                className={`${styles.segment} ${i === page ? styles.segmentActive : ""}`}
                onClick={() => goToPage(i)}
              />
            ))}
          </div>

          <div className={styles.nav}>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollBy(-1)}
              disabled={!canPrev}
              aria-label="Предыдущие"
            >
              <ArrowIcon variant="chevron" direction="left" size="0.95em" />
            </button>
            <button
              type="button"
              className={styles.navBtn}
              onClick={() => scrollBy(1)}
              disabled={!canNext}
              aria-label="Следующие"
            >
              <ArrowIcon variant="chevron" direction="right" size="0.95em" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
