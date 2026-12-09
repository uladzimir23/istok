"use client";

import { useState } from "react";
import Image from "next/image";
import type { MediaItem } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import styles from "./ProductCard.module.scss";

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

interface Props {
  gallery: MediaItem[];
  name: string;
  sizes?: string;
}

export function CardSlider({ gallery, name, sizes }: Props) {
  const [active, setActive] = useState(0);
  const hasMultiple = gallery.length > 1;
  const current = gallery[active];

  function prev(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setActive(i => (i - 1 + gallery.length) % gallery.length);
  }

  function next(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setActive(i => (i + 1) % gallery.length);
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(current.src)}
        alt=""
        aria-hidden="true"
        className={styles.imageGlass}
        loading="lazy"
        decoding="async"
      />
      <div key={active} className={styles.photoFrame}>
        <Image
          src={asset(current.src)}
          alt={current.alt || name}
          fill
          sizes={sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"}
          className={styles.image}
        />
      </div>

      {hasMultiple && (
        <>
          <button className={`${styles.slideNav} ${styles.slidePrev}`} onClick={prev} type="button" aria-label="Предыдущее фото">
            <ChevronLeft />
          </button>
          <button className={`${styles.slideNav} ${styles.slideNext}`} onClick={next} type="button" aria-label="Следующее фото">
            <ChevronRight />
          </button>
          <div className={styles.slideDots} aria-hidden="true">
            {gallery.map((_, i) => (
              <span key={i} className={`${styles.slideDot}${i === active ? ` ${styles.slideDotActive}` : ""}`} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
