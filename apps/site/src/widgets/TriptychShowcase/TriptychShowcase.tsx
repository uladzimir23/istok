"use client";

import { useState } from "react";
import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { BrandStripes } from "@/shared/ui/BrandStripes";
import styles from "./TriptychShowcase.module.scss";

export interface TriptychPanel {
  image: string;
  video?: string;
  poster?: string;
  label: string;
  meta?: string;
  href: string;
}

interface Props {
  eyebrow?: string;
  title?: string;
  description?: string;
  cta?: { label: string; href: string };
  panels: TriptychPanel[];
  compact?: boolean;
  straight?: boolean;
}

export function TriptychShowcase({ eyebrow, title, description, cta, panels, compact, straight }: Props) {
  const hasLead = Boolean(eyebrow || title || description || cta);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const innerCls = [
    hasLead ? styles.inner : styles.innerFull,
    compact  ? styles.innerCompact  : "",
    straight ? styles.innerStraight : "",
  ].filter(Boolean).join(" ");

  return (
    <section className={styles.section}>
      <div className={innerCls}>
        {hasLead && (
          <div className={styles.lead}>
            {eyebrow && (
              <p className={styles.eyebrow}>
                <span className={styles.dot} aria-hidden="true" />
                {eyebrow}
              </p>
            )}
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
            {cta && (
              <Link href={cta.href} className={styles.cta}>
                {cta.label}
                <ArrowIcon variant="corner" direction="right" size="0.8em" />
              </Link>
            )}
            <BrandStripes variant="ghost" size="md" className={styles.leadDecor} />
          </div>
        )}

        {/* Photo panels */}
        <div className={styles.panels}>
          {panels.map((p, i) => (
            <Link
              key={p.href + i}
              href={p.href}
              className={[
                styles.panel,
                hoveredIdx === i ? styles.panelExpanded : "",
                hoveredIdx !== null && hoveredIdx !== i ? styles.panelShrunk : "",
              ].filter(Boolean).join(" ")}
              style={{ zIndex: panels.length - i, animationDelay: `${320 + i * 80}ms` }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {p.video ? (
                <video
                  className={styles.panelImg}
                  poster={p.poster ? asset(p.poster) : undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  suppressHydrationWarning
                >
                  <source src={asset(p.video.replace(/\.mp4$/, ".webm"))} type="video/webm" />
                  <source src={asset(p.video)} type="video/mp4" />
                </video>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset(p.image)}
                  alt=""
                  aria-hidden="true"
                  className={styles.panelImg}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div className={styles.panelScrim} />
              <div className={styles.panelContent}>
                <div className={styles.panelText}>
                  <span className={styles.panelLabel}>{p.label}</span>
                  {p.meta && <span className={styles.panelMeta}>{p.meta}</span>}
                </div>
                <span className={styles.panelArrow} aria-hidden="true">
                  <ArrowIcon variant="corner" direction="right" size="1.1em" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
