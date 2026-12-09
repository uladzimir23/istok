import type { Product } from "@/entities/product";
import { ProductCard } from "@/widgets/ProductCard";
import styles from "./CategoryListing.module.scss";

interface Props {
  products: Product[];
  baseHref: string;
  emptyText?: string;
  kicker?: string;
  id?: string;
}

function pluralModels(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "модель";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "модели";
  return "моделей";
}

export function CategoryListing({
  products,
  baseHref,
  emptyText = "Скоро здесь появятся товары — каталог в работе.",
  kicker = "Модельный ряд",
  id,
}: Props) {
  if (products.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{emptyText}</p>
      </div>
    );
  }

  const ambientSrc = products[0].hero.src;
  const hasAmbient = !ambientSrc.endsWith(".svg");

  return (
    <section id={id} className={styles.section}>
      {hasAmbient && (
        <div className={styles.ambient} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.ambientImg} src={ambientSrc} alt="" />
          <div className={styles.ambientOverlay} />
        </div>
      )}

      <header className={styles.head}>
        <div className={styles.headInner}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} />
            Модельный ряд
          </p>
          <h2 className={styles.title}>{kicker}</h2>
        </div>
        <span className={styles.count}>
          {products.length} {pluralModels(products.length)}
        </span>
      </header>

      <div className={styles.grid}>
        {products.map((p, i) => (
          <ProductCard
            key={p.slug}
            product={p}
            href={`${baseHref}${p.slug}/`}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}

export { CategoryListing as default };
