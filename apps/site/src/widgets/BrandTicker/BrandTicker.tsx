import { Wordmark } from "@/shared/ui/Logo";
import { asset } from "@/shared/lib/assetPath";
import styles from "./BrandTicker.module.scss";

interface Props {
  /** Длительность одного цикла в секундах. */
  duration?: number;
}

// Знак бренда — тот же образ что в SectionDivider, вариант light-on-dark
// для тёмного фона футера.
const Divider = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={asset("/images/brand/logo-original.svg")} className={styles.divider} alt="" />
);

const REPEAT = 10; // повторений на сегмент; два сегмента → бесшовный луп

export function BrandTicker({ duration = 200 }: Props) {
  const units = Array.from({ length: REPEAT });

  const segment = (key: number) => (
    <span key={key} className={styles.seg}>
      {units.map((_, i) => (
        <span key={i} className={styles.unit}>
          <Wordmark className={styles.wordmark} />
          <Divider />
        </span>
      ))}
    </span>
  );

  return (
    <div className={styles.bar} aria-hidden="true">
      <div className={styles.track} style={{ animationDuration: `${duration}s` }}>
        {segment(0)}
        {segment(1)}
      </div>
    </div>
  );
}

export { BrandTicker as default };
