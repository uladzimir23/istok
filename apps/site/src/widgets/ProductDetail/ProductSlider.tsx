"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { MediaItem } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import { MSG } from "@/shared/lib/messages";
import { useLightbox } from "@/shared/lib/useLightbox";
import { ChevronIcon, ExpandIcon } from "@/shared/ui/icons";
import styles from "./ProductSlider.module.scss";

interface SlideState {
  current: number;
  leaving: number | null;
  dir: "next" | "prev";
  key: number;
}

interface Props {
  gallery: MediaItem[];
  name: string;
}

export function ProductSlider({ gallery, name }: Props) {
  const [state, setState] = useState<SlideState>({ current: 0, leaving: null, dir: "next", key: 0 });
  const [lightbox, setLightbox] = useState(false);
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const closeRef = useLightbox(lightbox, expandRef);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  const { current, leaving, dir, key } = state;
  const hasMultiple = gallery.length > 1;

  // Preload adjacent
  useEffect(() => {
    if (gallery.length <= 1) return;
    [
      (current - 1 + gallery.length) % gallery.length,
      (current + 1) % gallery.length,
    ].forEach(i => { const img = new window.Image(); img.src = asset(gallery[i].src); });
  }, [current, gallery]);

  // Keyboard in lightbox
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft")  navigateDir("prev");
      if (e.key === "ArrowRight") navigateDir("next");
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, current, gallery.length]);


  // Scroll active thumb into view
  useEffect(() => {
    const el = thumbsRef.current?.children[current] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [current]);

  function navigate(newIdx: number, direction: "next" | "prev") {
    setState(s => ({ current: newIdx, leaving: s.current, dir: direction, key: s.key + 1 }));
  }

  function navigateDir(direction: "next" | "prev") {
    setState(s => {
      const newIdx = direction === "next"
        ? (s.current + 1) % gallery.length
        : (s.current - 1 + gallery.length) % gallery.length;
      return { current: newIdx, leaving: s.current, dir: direction, key: s.key + 1 };
    });
  }

  function handlePrev(e: React.MouseEvent) { e.preventDefault(); e.stopPropagation(); navigateDir("prev"); }
  function handleNext(e: React.MouseEvent) { e.preventDefault(); e.stopPropagation(); navigateDir("next"); }

  function handleTouchStart(e: React.TouchEvent) { touchStartX.current = e.touches[0].clientX; }
  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    navigateDir(delta < 0 ? "next" : "prev");
  }

  const currentItem = gallery[current];

  return (
    <>
      <div className={styles.wrap}>
        {/* Main image */}
        <div
          className={styles.main}
          onTouchStart={hasMultiple ? handleTouchStart : undefined}
          onTouchEnd={hasMultiple ? handleTouchEnd : undefined}
          data-sliding={leaving !== null ? "true" : undefined}
        >
          {/* Ambient blur */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(currentItem.src)}
            alt=""
            aria-hidden="true"
            className={styles.ambient}
            loading="lazy"
            decoding="async"
          />

          {/* Exiting slot */}
          {leaving !== null && (
            <div
              key={`out-${key}`}
              className={`${styles.slot} ${dir === "next" ? styles.exitLeft : styles.exitRight}`}
            >
              <Image
                src={asset(gallery[leaving].src)}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className={styles.slotImg}
              />
            </div>
          )}

          {/* Entering slot */}
          <div
            key={`in-${key}`}
            className={`${styles.slot} ${leaving !== null ? (dir === "next" ? styles.enterRight : styles.enterLeft) : ""}`}
            onAnimationEnd={() => setState(s => ({ ...s, leaving: null }))}
          >
            <Image
              src={asset(currentItem.src)}
              alt={currentItem.alt || name}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className={styles.slotImg}
              priority={current === 0}
            />
          </div>

          {/* Expand */}
          <button ref={expandRef} className={styles.expandBtn} onClick={() => setLightbox(true)} aria-label={MSG.ARIA_LIGHTBOX_OPEN} type="button">
            <ExpandIcon size={16} />
          </button>

          {/* Prev / Next */}
          {hasMultiple && (
            <>
              <button className={`${styles.navBtn} ${styles.navPrev}`} onClick={handlePrev} aria-label={MSG.ARIA_PREV} type="button">
                <ChevronIcon dir="left" />
              </button>
              <button className={`${styles.navBtn} ${styles.navNext}`} onClick={handleNext} aria-label={MSG.ARIA_NEXT} type="button">
                <ChevronIcon dir="right" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail strip */}
        {hasMultiple && (
          <div className={styles.thumbs} ref={thumbsRef}>
            {gallery.map((item, i) => (
              <button
                key={i}
                type="button"
                className={`${styles.thumb}${i === current ? ` ${styles.thumbActive}` : ""}`}
                onClick={() => navigate(i, i > current ? "next" : "prev")}
                aria-label={`Фото ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(item.src)} alt="" className={styles.thumbImg} loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {mounted && lightbox && createPortal(
        <div className={styles.lightbox} onClick={() => setLightbox(false)} role="dialog" aria-modal="true" aria-label="Просмотр фото">
          <button ref={closeRef} className={styles.lbClose} onClick={() => setLightbox(false)} aria-label={MSG.ARIA_CLOSE} type="button">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          </button>
          {hasMultiple && (
            <button className={`${styles.lbNav} ${styles.lbNavPrev}`} onClick={e => { e.stopPropagation(); navigateDir("prev"); }} aria-label={MSG.ARIA_PREV} type="button">
              <ChevronIcon dir="left" />
            </button>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(currentItem.src)} alt={currentItem.alt || name} className={styles.lbImg} onClick={e => e.stopPropagation()} />
          {hasMultiple && (
            <button className={`${styles.lbNav} ${styles.lbNavNext}`} onClick={e => { e.stopPropagation(); navigateDir("next"); }} aria-label={MSG.ARIA_NEXT} type="button">
              <ChevronIcon dir="right" />
            </button>
          )}
          {hasMultiple && (
            <div className={styles.lbDots} aria-hidden="true">
              {gallery.map((_, i) => (
                <span key={i} className={`${styles.lbDot}${i === current ? ` ${styles.lbDotActive}` : ""}`} />
              ))}
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
