"use client";

import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import styles from "./ProductGallery.module.scss";

interface Props {
  items: MediaItem[];
}

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M11 2h5v5M12 6l4-4M7 16H2v-5M6 12l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function ProductGallery({ items }: Props) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  const prev = useCallback(() =>
    setActive(i => (i - 1 + items.length) % items.length), [items.length]);
  const next = useCallback(() =>
    setActive(i => (i + 1) % items.length), [items.length]);

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [lightbox, prev, next]);

  useEffect(() => {
    document.body.style.overflow = lightbox ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lightbox]);

  const hasMultiple = items.length > 1;
  const current = items[active];

  return (
    <>
      <div className={`${styles.wrap}${hasMultiple ? ` ${styles.wrapMulti}` : ""}`}>
        {hasMultiple && (
          <div className={styles.thumbs}>
            {items.map((item, i) => (
              <button
                key={`${item.src}-${i}`}
                className={`${styles.thumb}${i === active ? ` ${styles.thumbActive}` : ""}`}
                onClick={() => setActive(i)}
                type="button"
                aria-label={`Фото ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(item.src)} className={styles.thumbImg} loading="lazy" alt="" aria-hidden />
              </button>
            ))}
          </div>
        )}

        <div className={styles.main}>
          {/* Ambient blurred bg */}
          <div className={styles.mainAmbient} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(current.src)} className={styles.mainAmbientImg} alt="" />
            <div className={styles.mainAmbientOverlay} />
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={active}
            src={asset(current.src)}
            alt={current.alt}
            className={styles.mainImg}
            loading="eager"
            fetchPriority="high"
            onClick={() => setLightbox(true)}
          />

          <button className={styles.expandBtn} onClick={() => setLightbox(true)} aria-label="Открыть на весь экран" type="button">
            <ExpandIcon />
          </button>

          {hasMultiple && (
            <>
              <button className={`${styles.navBtn} ${styles.navBtnPrev}`} onClick={prev} aria-label="Предыдущее фото" type="button">
                <ChevronLeft />
              </button>
              <button className={`${styles.navBtn} ${styles.navBtnNext}`} onClick={next} aria-label="Следующее фото" type="button">
                <ChevronRight />
              </button>
            </>
          )}

          {hasMultiple && (
            <div className={styles.dots} aria-hidden="true">
              {items.map((_, i) => (
                <span key={i} className={`${styles.dot}${i === active ? ` ${styles.dotActive}` : ""}`} />
              ))}
            </div>
          )}
        </div>
      </div>

      {mounted && lightbox && createPortal(
        <div className={styles.lightbox} onClick={() => setLightbox(false)} role="dialog" aria-modal="true" aria-label="Просмотр фото">
          <button className={styles.lightboxClose} onClick={() => setLightbox(false)} aria-label="Закрыть" type="button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          </button>

          {hasMultiple && (
            <button className={`${styles.lightboxNav} ${styles.lightboxNavPrev}`} onClick={e => { e.stopPropagation(); prev(); }} aria-label="Предыдущее фото" type="button">
              <ChevronLeft />
            </button>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(current.src)} alt={current.alt} className={styles.lightboxImg} onClick={e => e.stopPropagation()} />

          {hasMultiple && (
            <button className={`${styles.lightboxNav} ${styles.lightboxNavNext}`} onClick={e => { e.stopPropagation(); next(); }} aria-label="Следующее фото" type="button">
              <ChevronRight />
            </button>
          )}

          {hasMultiple && (
            <div className={styles.lightboxDots} aria-hidden="true">
              {items.map((_, i) => (
                <span key={i} className={`${styles.lightboxDot}${i === active ? ` ${styles.lightboxDotActive}` : ""}`} />
              ))}
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
