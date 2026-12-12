import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./ProductionProcess.module.scss";

interface Step {
  num: string;
  title: string;
  image: string;
  video?: string;
}

const STEPS: Step[] = [
  { num: "01", title: "Заготовка\nи обработка", image: "/images/production/step-01.jpg", video: "/videos/production-step-01.mp4" },
  { num: "02", title: "Каркас\nи сборка",       image: "/images/production/step-02.jpg", video: "/videos/production-step-02.mp4" },
  { num: "03", title: "Обивка\nи отделка",       image: "/images/production/step-03.jpg" },
  { num: "04", title: "Контроль\nи отгрузка",    image: "/images/production/step-04.jpg" },
];

function mp4ToWebm(src: string) {
  return src.replace(/\.mp4$/, ".webm");
}

export function ProductionProcess() {
  return (
    <section className={styles.section} aria-labelledby="process-h2">
      {/* ── Hero row ── */}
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
          <video className={styles.heroPhoto} autoPlay muted loop playsInline aria-hidden="true">
            <source src={asset("/videos/production-hero.webm")} type="video/webm" />
            <source src={asset("/videos/production-hero.mp4")}  type="video/mp4" />
          </video>
        </div>
      </div>

      {/* ── Process steps row ── */}
      <div className={styles.processRow}>
        <div className={styles.processLabel}>
          <span className={styles.labelText}>Производственный<br />процесс</span>
          <span className={styles.labelLine} aria-hidden="true" />
        </div>
        <ol className={styles.steps}>
          {STEPS.map((s) => (
            <li key={s.num} className={styles.step}>
              <div className={styles.stepHead}>
                <span className={styles.stepNum}>{s.num}</span>
                <span className={styles.stepTitle}>{s.title}</span>
              </div>
              <div className={styles.stepImg}>
                {s.video ? (
                  <video className={styles.stepPhoto} autoPlay muted loop playsInline aria-hidden="true">
                    <source src={asset(mp4ToWebm(s.video))} type="video/webm" />
                    <source src={asset(s.video)} type="video/mp4" />
                  </video>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset(s.image)}
                    alt=""
                    aria-hidden="true"
                    className={styles.stepPhoto}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export { ProductionProcess as default };
