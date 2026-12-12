import Link from "next/link";
import type { Product } from "@/entities/product";
import { CardSlider } from "./CardSlider";
import { MSG } from "@/shared/lib/messages";
import styles from "./ProductCard.module.scss";

const BADGE_LABELS: Record<NonNullable<Product["badge"]>, string> = {
  new: "Новинка",
  hit: "Хит",
  "order-only": "Под заказ",
};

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
    <article className={styles.card}>
      <Link href={href} className={styles.imageLink} tabIndex={-1} aria-hidden="true">
        <div className={styles.imageBox}>
          <CardSlider gallery={product.gallery} name={product.name} />
          {product.badge && (
            <span className={styles.badge} data-badge={product.badge} aria-label={BADGE_LABELS[product.badge]}>
              {BADGE_LABELS[product.badge]}
            </span>
          )}
          <span className={styles.cta} aria-hidden="true">
            {MSG.CTA_REQUEST_QUOTE} →
          </span>
        </div>
      </Link>
      <div className={styles.caption}>
        <Link href={href} className={styles.cardStretch} tabIndex={-1} aria-hidden="true" />
        <div className={styles.titleRow}>
          {num && <span className={styles.num}>{num}</span>}
          <h3 className={styles.name}>
            <Link href={href} className={styles.cardLink}>{product.name}</Link>
          </h3>
        </div>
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
    </article>
  );
}

export { ProductCard as default };
