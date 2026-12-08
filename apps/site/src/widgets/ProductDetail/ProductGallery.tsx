"use client";

import { useState } from "react";
import type { MediaItem } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import styles from "./ProductGallery.module.scss";

interface Props {
  items: MediaItem[];
}

export function ProductGallery({ items }: Props) {
  const [active, setActive] = useState(0);

  const hasMultiple = items.length > 1;

  return (
    <div className={`${styles.wrap}${hasMultiple ? ` ${styles.wrapMulti}` : ""}`}>
      {hasMultiple && (
        <div className={styles.thumbs}>
          {items.map((item, i) => (
            <button
              key={`${item.src}-${i}`}
              className={`${styles.thumb}${i === active ? ` ${styles.thumbActive}` : ""}`}
              onClick={() => setActive(i)}
              type="button"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(item.src)}
                className={styles.thumbImg}
                loading="lazy"
                alt=""
                aria-hidden
              />
            </button>
          ))}
        </div>
      )}
      <div className={styles.main}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={active}
          src={asset(items[active].src)}
          alt={items[active].alt}
          className={styles.mainImg}
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
