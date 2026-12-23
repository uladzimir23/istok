import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./ProductionSection.module.scss";

interface Step {
  num: string;
  title: string;
  image: string;
  video?: string;
  poster?: string;
}

const STEPS: Step[] = [
  {
    num: "02", title: "Каркас и сборка",
    image: "/videos/production-step-02-poster.jpg",
    video: "/videos/production-step-02.mp4",
    poster: "/videos/production-step-02-poster.jpg",
  },
  { num: "03", title: "Обивка и отделка",    image: "/videos/production-step-03-poster.jpg", video: "/videos/production-step-03.mp4", poster: "/videos/production-step-03-poster.jpg" },
  { num: "04", title: "Контроль и отгрузка", image: "/videos/production-step-04-poster.jpg", video: "/videos/production-step-04.mp4", poster: "/videos/production-step-04-poster.jpg" },
];

export function ProductionSection() {
  return (
    <section className={styles.section} aria-labelledby="production-h2">
      <div className={styles.inner}>

        {/* ── Текстовый блок ───────────────────────────────────────── */}
        <div className={styles.lead}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            О фабрике
          </p>
          <h2 id="production-h2" className={styles.title}>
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

        {/* ── Правая колонка: большая панель + 3 шага ─────────────── */}
        <div className={styles.panels}>

          {/* Большой hero-фрейм (шаг 01, диагональный скос слева) */}
          <div className={styles.largePanel}>
            <video
              className={styles.media}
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
            <div className={styles.scrim} />
            <div className={styles.largePanelContent}>
              <div className={styles.panelText}>
                <span className={styles.panelLabel}>Заготовка и обработка</span>
                <span className={styles.panelMeta}>01</span>
              </div>
            </div>
          </div>

          {/* Три шага производственного процесса */}
          <div className={styles.steps}>
            {STEPS.map((s, i) => (
              <Link
                key={s.num}
                href="/about/"
                className={styles.step}
                style={{ zIndex: STEPS.length - i }}
              >
                {s.video ? (
                  <video
                    className={styles.media}
                    poster={s.poster ? asset(s.poster) : undefined}
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                  >
                    <source src={asset(s.video.replace(/\.mp4$/, ".webm"))} type="video/webm" />
                    <source src={asset(s.video)} type="video/mp4" />
                  </video>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset(s.image)}
                    alt=""
                    aria-hidden="true"
                    className={styles.media}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className={styles.scrim} />
                <div className={styles.panelContent}>
                  <div className={styles.panelText}>
                    <span className={styles.panelLabel}>{s.title}</span>
                    <span className={styles.panelMeta}>{s.num}</span>
                  </div>
                  <span className={styles.panelArrow} aria-hidden="true">
                    <ArrowIcon variant="corner" direction="right" size="1.1em" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

export { ProductionSection as default };
