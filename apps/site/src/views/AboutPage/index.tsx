import Link from "next/link";
import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { CTABand } from "@/widgets/CTABand";
import { SectionDivider } from "@/widgets/SectionDivider";
import styles from "./about.module.scss";

export const metadata = {
  title: "О фабрике",
  description: "Мебельная фабрика «Исток-мебель» — производство в Березино с 2001 года.",
};

const STATS = [
  { num: "2001", label: "год основания\nфабрики" },
  { num: "18+",  label: "лет на рынке\nБеларуси и СНГ" },
  { num: "~⅓",  label: "залов РБ оснащено\nнашими креслами" },
  { num: "2000+", label: "м² производственного\nцеха в Березино" },
];

const DIRECTIONS = [
  {
    eyebrow: "B2B / Госзаказ",
    title: "Театральные кресла",
    text: "Поставки в дома культуры, концертные залы и ВУЗ-аудитории по всей Беларуси и странам СНГ. Работаем по государственным контрактам через ЭТП.",
    href: "/kresla/",
    link: "Смотреть модели",
  },
  {
    eyebrow: "Корпусная мебель",
    title: "Комоды, столы,\nстеллажи, шкафы",
    text: "Производство под индивидуальные размеры. Материалы — берёза, ЛДСП 18 мм, МДФ. Сборка и доставка по Беларуси.",
    href: "/korpusnaya/",
    link: "В каталог",
  },
  {
    eyebrow: "Мебель для спальни",
    title: "Комоды, тумбы,\nтахты, шкафы",
    text: "Мебель для спальни с панельными МДФ-фасадами современного дизайна. Производство под индивидуальные размеры.",
    href: "/spalnya/",
    link: "В каталог",
  },
];

const FACTS = [
  { label: "Юридическое лицо",  value: "ООО «Элис»" },
  { label: "УНП",               value: "500320745" },
  { label: "Адрес производства", value: "ул. Зелёная 31, Березино, 223311" },
  { label: "Режим работы",       value: "Пн–Пт, 8:00–17:00" },
  { label: "Материалы",          value: "Берёза, ЛДСП, МДФ — ГОСТ" },
  { label: "Доставка",           value: "По Беларуси и СНГ" },
];

export default function AboutPage() {
  return (
    <PageShell crumbs={[{ label: "О фабрике" }]}>
      <PageHeader
        eyebrow="О компании"
        title="«Исток-мебель» — производство в Березино"
        description="Работаем с 2001 года. Театральные кресла для B2B / госзаказа, корпусная мебель и мебель для спальни."
        cta={{ label: "Связаться с нами", href: "/contacts/" }}
      />

      {/* Stats */}
      <div className={styles.stats}>
        {STATS.map((s) => (
          <div key={s.num} className={styles.stat}>
            <span className={styles.statNum}>{s.num}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Directions */}
      <section className={styles.directions}>
        <p className={styles.sectionLabel}>Направления</p>
        <div className={styles.dirGrid}>
          {DIRECTIONS.map((d) => (
            <div key={d.href} className={styles.dirCard}>
              <span className={styles.dirEyebrow}>{d.eyebrow}</span>
              <h2 className={styles.dirTitle} style={{ whiteSpace: "pre-line" }}>{d.title}</h2>
              <p className={styles.dirText}>{d.text}</p>
              <Link href={d.href} className={styles.dirLink}>
                {d.link}
                <ArrowIcon variant="chevron" direction="right" size="0.85em" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Production */}
      <section className={styles.production}>
        <div className={styles.productionLeft}>
          <p className={styles.sectionLabel}>Производство</p>
          <h2 className={styles.productionTitle}>Цех в Березино</h2>
          <p className={styles.productionText}>
            Собственный цех площадью более 2000 м² оснащён современным
            деревообрабатывающим оборудованием. Все материалы — белорусские
            и российские поставщики, сертифицированы по ГОСТ.
          </p>
        </div>
        <div className={styles.productionFacts}>
          {FACTS.map((f) => (
            <div key={f.label} className={styles.productionFact}>
              <span className={styles.factLabel}>{f.label}</span>
              <span className={styles.factValue}>{f.value}</span>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />
      <CTABand />
    </PageShell>
  );
}
