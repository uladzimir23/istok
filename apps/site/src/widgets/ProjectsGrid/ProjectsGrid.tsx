import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/entities/project";
import { asset } from "@/shared/lib/assetPath";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./ProjectsGrid.module.scss";

interface Props {
  projects: Project[];
  emptyText?: string;
}

export function ProjectsGrid({
  projects,
  emptyText = "Проекты скоро появятся — портфолио в работе.",
}: Props) {
  return (
    <section className={styles.wrap}>
      <header className={styles.head}>
        <div className={styles.headInner}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Портфолио
          </p>
          <h1 className={styles.title}>Реализованные<br />проекты</h1>
          <p className={styles.lede}>
            За 18 лет мы оснастили театры, концертные залы и ВУЗ-аудитории
            по всей Беларуси. Ниже — выборка поставок зрительских кресел.
          </p>
        </div>
        <div className={styles.headMeta}>
          <span className={styles.count}>{String(projects.length).padStart(2, "0")}</span>
          <span className={styles.countLabel}>объектов<br />в портфолио</span>
          <Link href="/contacts/" className={styles.headCta}>
            Запросить проект
            <ArrowIcon variant="chevron" direction="right" size="0.85em" />
          </Link>
        </div>
      </header>

      {projects.length === 0 ? (
        <div className={styles.empty}><p>{emptyText}</p></div>
      ) : (
        <ol className={styles.grid}>
          {projects.map((p, idx) => (
            <li
              key={p.slug}
              className={`${styles.card}${idx === 0 ? ` ${styles.cardFeatured}` : ""}`}
            >
              <div className={styles.photoFrame} aria-hidden="true">
                <Image
                  src={asset(p.hero.src)}
                  alt=""
                  fill
                  sizes={
                    idx === 0
                      ? "(max-width: 48rem) 100vw, 66vw"
                      : "(max-width: 48rem) 100vw, (max-width: 64rem) 50vw, 33vw"
                  }
                  className={styles.photo}
                />
                <div className={styles.scrim} />
              </div>

              <div className={styles.topRow}>
                <span className={styles.num}>{String(p.order).padStart(2, "0")}</span>
                <span className={styles.divider} aria-hidden="true" />
                <span className={styles.year}>{p.year}</span>
              </div>

              <h2 className={styles.cardTitle}>{p.objectType}</h2>

              <div className={styles.bottomRow}>
                <div className={styles.meta}>
                  <span className={styles.city}>{p.city}</span>
                  <span className={styles.delivered}>{p.delivered}</span>
                </div>
                <span className={styles.arrow} aria-hidden="true">
                  <ArrowIcon variant="corner" direction="right" size="1.4em" />
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export { ProjectsGrid as default };
