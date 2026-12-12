import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./ProductionProcess.module.scss";

export function ProductionProcess() {
  return (
    <section className={styles.section} aria-labelledby="process-h2">
      <div className={styles.hero}>
        <div className={styles.lead}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            О фабрике
          </p>
          <h2 id="process-h2" className={styles.title}>
            От бруса<br />до зала
          </h2>
          <p className={styles.lede}>
            Полный цикл производства мебели —<br />
            от заготовки материалов до оснащения<br />
            готовых пространств.
          </p>
          <Link href="/about/" className={styles.cta}>
            Подробнее о производстве
            <ArrowIcon variant="corner" direction="right" size="0.8em" />
          </Link>
        </div>
        <div className={styles.heroImg}>
          <video
            className={styles.heroPhoto}
            poster={asset("/videos/production-hero-poster.jpg")}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          >
            <source src={asset("/videos/production-hero.webm")} type="video/webm" />
            <source src={asset("/videos/production-hero.mp4")}  type="video/mp4" />
          </video>
        </div>
      </div>
    </section>
  );
}

export { ProductionProcess as default };
