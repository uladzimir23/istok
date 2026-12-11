"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { MediaItem } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import { MSG } from "@/shared/lib/messages";
import { ChevronIcon } from "@/shared/ui/icons";
import styles from "./ProductCard.module.scss";

interface Props {
  gallery: MediaItem[];
  name: string;
  sizes?: string;
}

interface SlideState {
  current: number;
  leaving: number | null;
  dir: "next" | "prev";
  key: number;
}

export function CardSlider({ gallery, name, sizes }: Props) {
  const [state, setState] = useState<SlideState>({
    current: 0,
    leaving: null,
    dir: "next",
    key: 0,
  });

  const { current, leaving, dir, key } = state;
  const hasMultiple = gallery.length > 1;
  const sizesVal = sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";
  const touchStartX = useRef<number | null>(null);

  // Preload adjacent images
  useEffect(() => {
    if (gallery.length <= 1) return;
    const idxs = [
      (current - 1 + gallery.length) % gallery.length,
      (current + 1) % gallery.length,
    ];
    idxs.forEach(i => {
      const img = new window.Image();
      img.src = asset(gallery[i].src);
    });
  }, [current, gallery]);

  function navigate(newIdx: number, direction: "next" | "prev") {
    setState(s => ({
      current: newIdx,
      leaving: s.current,
      dir: direction,
      key: s.key + 1,
    }));
  }

  function handlePrev(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    navigate((current - 1 + gallery.length) % gallery.length, "prev");
  }

  function handleNext(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    navigate((current + 1) % gallery.length, "next");
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) navigate((current + 1) % gallery.length, "next");
    else navigate((current - 1 + gallery.length) % gallery.length, "prev");
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(gallery[current].src)}
        alt=""
        aria-hidden="true"
        className={styles.imageGlass}
        loading="lazy"
        decoding="async"
      />
      <div
        className={styles.photoFrame}
        data-sliding={leaving !== null ? "true" : undefined}
        onTouchStart={hasMultiple ? handleTouchStart : undefined}
        onTouchEnd={hasMultiple ? handleTouchEnd : undefined}
      >
        {/* Уходящее изображение */}
        {leaving !== null && (
          <div
            key={`out-${key}`}
            className={`${styles.slideSlot} ${dir === "next" ? styles.slideExitLeft : styles.slideExitRight}`}
          >
            <Image
              src={asset(gallery[leaving].src)}
              alt=""
              fill
              sizes={sizesVal}
              className={styles.image}
            />
          </div>
        )}
        {/* Входящее изображение */}
        <div
          key={`in-${key}`}
          className={`${styles.slideSlot} ${leaving !== null ? (dir === "next" ? styles.slideEnterRight : styles.slideEnterLeft) : ""}`}
          onAnimationEnd={() => setState(s => ({ ...s, leaving: null }))}
        >
          <Image
            src={asset(gallery[current].src)}
            alt={gallery[current].alt || name}
            fill
            sizes={sizesVal}
            className={styles.image}
          />
        </div>
      </div>

      {hasMultiple && (
        <>
          <button className={`${styles.slideNav} ${styles.slidePrev}`} onClick={handlePrev} type="button" aria-label={MSG.ARIA_PREV}>
            <ChevronIcon dir="left" size={16} strokeWidth={2} />
          </button>
          <button className={`${styles.slideNav} ${styles.slideNext}`} onClick={handleNext} type="button" aria-label={MSG.ARIA_NEXT}>
            <ChevronIcon dir="right" size={16} strokeWidth={2} />
          </button>
          <div className={styles.slideDots} aria-hidden="true">
            {gallery.map((_, i) => (
              <span key={i} className={`${styles.slideDot}${i === current ? ` ${styles.slideDotActive}` : ""}`} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
