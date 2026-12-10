"use client";
import { useState, useEffect } from "react";
import { HeroBanner } from "./variants/banner";
import { HeroMagBanner } from "./variants/HeroMagBanner";
import { HeroPageBanner } from "./variants/HeroPageBanner";
import { HeroCinematic } from "./variants/HeroCinematic";
import { HeroSplit } from "./variants/HeroSplit";
import { HeroEditorial } from "./variants/HeroEditorial";
import { HeroMagazine } from "./variants/HeroMagazine";
import { HeroMarquee } from "./variants/HeroMarquee";
import { HeroTriptych } from "./variants/HeroTriptych";
import { HeroBranded } from "./variants/HeroBranded";
import styles from "./HeroDevSwitcher.module.scss";

type Variant =
  | "banner"
  | "magbanner"
  | "pagebanner"
  | "cinematic"
  | "split"
  | "editorial"
  | "magazine"
  | "marquee"
  | "triptych"
  | "branded";

const VARIANTS: Variant[] = [
  "banner",
  "magbanner",
  "pagebanner",
  "cinematic",
  "split",
  "editorial",
  "magazine",
  "marquee",
  "triptych",
  "branded",
];

const HEROES: Record<Variant, React.ComponentType> = {
  banner: HeroBanner,
  magbanner: HeroMagBanner,
  pagebanner: HeroPageBanner,
  cinematic: HeroCinematic,
  split: HeroSplit,
  editorial: HeroEditorial,
  magazine: HeroMagazine,
  marquee: HeroMarquee,
  triptych: HeroTriptych,
  branded: HeroBranded,
};

const LS_KEY = "dev:hero-variant";
const DEFAULT: Variant = "banner";

function isVariant(v: unknown): v is Variant {
  return typeof v === "string" && (VARIANTS as string[]).includes(v);
}

export function HeroDevSwitcher() {
  const [active, setActive] = useState<Variant>(DEFAULT);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const stored = localStorage.getItem(LS_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isVariant(stored)) setActive(stored);
  }, []);

  function pick(v: Variant) {
    setActive(v);
    localStorage.setItem(LS_KEY, v);
  }

  const Hero = HEROES[mounted ? active : DEFAULT];

  return (
    <>
      <Hero />
      {process.env.NODE_ENV !== "production" && mounted && (
        <div className={styles.panel} aria-hidden="true">
          <span className={styles.label}>HERO</span>
          <span className={styles.sep} />
          {VARIANTS.map((v) => (
            <button
              key={v}
              type="button"
              className={`${styles.btn}${v === active ? ` ${styles.active}` : ""}`}
              onClick={() => pick(v)}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
