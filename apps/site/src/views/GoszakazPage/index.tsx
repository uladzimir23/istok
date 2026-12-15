import Link from "next/link";
import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { PageHeader } from "@/shared/ui/PageHeader";
import { GovClients } from "@/widgets/GovClients";
import { Certificates } from "@/widgets/Certificates";
import { ProjectsTeaser } from "@/widgets/ProjectsTeaser";
import { CTABand } from "@/widgets/CTABand";
import { SectionDivider } from "@/widgets/SectionDivider";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { getAllProjects } from "@/entities/project";
import styles from "./GoszakazPage.module.scss";

export const metadata = {
  title: "Государственный заказ",
  description:
    "Поставки театральных кресел по госзаказу в Беларуси. Работаем через ЭТП. МВД, МЧС, суды, театры, исполкомы.",
};

const PROCESS = [
  {
    num: "01",
    title: "Запрос или тендер",
    text: "Принимаем прямые заявки от организаций и участвуем в процедурах на ЭТП (goszakupki.by, торги.бел).",
  },
  {
    num: "02",
    title: "Коммерческое предложение",
    text: "Готовим спецификацию, расчёт стоимости, образцы и сертификаты в течение 1–2 рабочих дней.",
  },
  {
    num: "03",
    title: "Договор и оплата",
    text: "Работаем по договору поставки. Безналичный расчёт, отсрочка платежа по согласованию.",
  },
  {
    num: "04",
    title: "Производство и доставка",
    text: "Собственное производство в Березино. Сроки — от 2 недель. Доставка и монтаж по всей Беларуси.",
  },
  {
    num: "05",
    title: "Гарантия",
    text: "Гарантийный срок — 18 месяцев. Сервисное обслуживание и запасные части.",
  },
];

export default function GoszakazPage() {
  return (
    <PageShell crumbs={[{ label: "Госзаказ" }]}>
      <PageHeader
        eyebrow="Тендеры и госзакупки"
        title={<>Государственный<br/>заказ</>}
        description="Поставляем театральные кресла и корпусную мебель государственным учреждениям Беларуси с 2001 года. Работаем через ЭТП и по прямым договорам."
        cta={{ label: "Запросить спецификацию", href: "/contacts/" }}
        pdf="/documents/catalogs/kresla.pdf"
      />

      {/* Process — triptych layout: lead left + 5 compact step panels right */}
      <section className={styles.process} aria-labelledby="process-h2">
        <div className={styles.processInner}>
          <div className={styles.processLead}>
            <p className={styles.processEyebrow}>
              <span className={styles.processDot} aria-hidden="true" />
              Как мы работаем
            </p>
            <h2 id="process-h2" className={styles.processTitle}>Схема работы по госзаказу</h2>
            <p className={styles.processDesc}>
              Принимаем заявки напрямую и участвуем в тендерах на ЭТП. Полный цикл — от спецификации до монтажа.
            </p>
            <Link href="/contacts/" className={styles.processCta}>
              Запросить спецификацию
              <ArrowIcon variant="corner" direction="right" size="0.8em" />
            </Link>
          </div>

          <ol className={styles.panels}>
            {PROCESS.map((s) => (
              <li key={s.num} className={styles.panel}>
                <span className={styles.panelNum}>{s.num}</span>
                <strong className={styles.panelTitle}>{s.title}</strong>
                <p className={styles.panelText}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SectionDivider />
      <GovClients />
      <SectionDivider />
      <Certificates />
      <SectionDivider />
      <ProjectsTeaser projects={getAllProjects()} />
      <SectionDivider />
      <CTABand />
    </PageShell>
  );
}
