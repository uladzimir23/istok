import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/entities/product";
import { asset } from "@/shared/lib/assetPath";
import styles from "./ProductCard.module.scss";

interface Props {
  product: Product;
  href: string;
  index?: number;
  wide?: boolean;
}

export function ProductCard({ product, href, index }: Props) {
  const num =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  const meta =
    product.materials.length > 0
      ? product.materials.slice(0, 3).join(" · ")
      : product.summary;

  const dim = product.sizes[0]?.totalDimensions;
  const dimStr = dim
    ? `${dim.width} × ${dim.height} × ${dim.length} мм`
    : null;

  const displayColors = product.colors.slice(0, 5);
  const extraColors = product.colors.length > 5 ? product.colors.length - 5 : 0;

  const price =
    product.pricingTiers.length > 0
      ? product.pricingTiers[0].priceByn
      : product.priceByn;

  return (
    <Link href={href} className={styles.card}>
      <div className={styles.imageBox}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(product.hero.src)}
          alt=""
          aria-hidden="true"
          className={styles.imageGlass}
          loading="lazy"
          decoding="async"
        />
        <div className={styles.photoFrame}>
          <Image
            src={asset(product.hero.src)}
            alt={product.hero.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={styles.image}
          />
        </div>
        <span className={styles.cta} aria-hidden="true">
          Запросить →
        </span>
      </div>
      <div className={styles.caption}>
        <p className={styles.titleRow}>
          {num && <span className={styles.num}>{num}</span>}
          <span className={styles.name}>{product.name}</span>
        </p>
        {meta && <p className={styles.meta}>{meta}</p>}
        {dimStr && <p className={styles.dim}>{dimStr}</p>}
        {displayColors.length > 0 && (
          <div className={styles.colors}>
            {displayColors.map((c) => (
              <span
                key={c.hex}
                className={styles.swatch}
                style={{ background: c.hex }}
                title={c.name}
              />
            ))}
            {extraColors > 0 && (
              <span className={styles.extraColors}>+{extraColors}</span>
            )}
          </div>
        )}
        <p className={styles.price}>
          {price ? `от ${price} BYN` : "Цена по запросу"}
        </p>
      </div>
    </Link>
  );
}

export { ProductCard as default };
