import Link from "next/link";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./Certificates.module.scss";

interface Cert {
  abbr: string;
  title: string;
  meta: string;
  scope: string;
  pdf: string;
  filename: string;
}

const CERTS: Cert[] = [
  {
    abbr: "ДС",
    title: "Декларация соответствия ЕАЭС",
    meta: "ТР ТС 025/2012 · кресла ПМ-1..М5 · № BY/112 11.01.ТР025 000.00 40273",
    scope: "ЕАЭС · до 05.05.2030",
    pdf: "/documents/certs/deklaraciya-sootvetstviia.pdf",
    filename: "Декларация_соответствия_Элис.pdf",
  },
  {
    abbr: "БТ",
    title: "Сертификат собственного производства",
    meta: "Кресла ПМ-1..М-5, М1..М5 · № BYPR6107314001",
    scope: "Беларусь · до 26.06.2027",
    pdf: "/documents/certs/sertifikat-btpp.pdf",
    filename: "Элис_кресла_сертификат.pdf",
  },
  {
    abbr: "ГР",
    title: "Свидетельство о государственной регистрации",
    meta: "ООО «Элис» · рег. № 500320745 · г. Сморгонь",
    scope: "Беларусь · с 13.11.2001",
    pdf: "/documents/certs/svidetelstvo-gr.pdf",
    filename: "СВИДЕТЕЛЬСТВО_производитель.pdf",
  },
];

function DownloadIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 14h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

export function Certificates() {
  return (
    <section className={styles.section} aria-labelledby="certs-h2">
      <header className={styles.head}>
        <div className={styles.headInner}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Сертификаты · стандарты
          </p>
          <h2 id="certs-h2" className={styles.title}>
            Тендерный комплект
          </h2>
          <p className={styles.lede}>
            Готовы к участию в государственных закупках Беларуси, России и стран
            ЕАЭС. Полный пакет документов предоставляем по запросу после&nbsp;NDA.
          </p>
        </div>
        <Link href="/contacts/" className={styles.headCta}>
          Запросить документы
          <ArrowIcon variant="chevron" direction="right" size="0.85em" />
        </Link>
      </header>

      <ul className={styles.list}>
        {CERTS.map((c) => (
          <li key={c.abbr} className={styles.item}>
            <div className={styles.stamp} aria-hidden="true">
              {c.abbr}
            </div>

            <div className={styles.info}>
              <h3 className={styles.itemTitle}>{c.title}</h3>
              <p className={styles.itemMeta}>{c.meta}</p>
              <p className={styles.itemScope}>
                <span className={styles.scopeLabel}>Действие</span>
                {c.scope}
              </p>
            </div>

            <div className={styles.actions}>
              <a
                href={c.pdf}
                download={c.filename}
                className={styles.downloadBtn}
              >
                <DownloadIcon />
                Скачать
              </a>
              <a
                href={c.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.viewLink}
              >
                Открыть
                <ArrowIcon variant="corner" direction="right" size="0.75em" />
              </a>
            </div>
          </li>
        ))}
      </ul>

      <p className={styles.note}>
        Также по запросу: паспорта изделий, протоколы испытаний тканей
        (воспламеняемость, токсичность), копии договоров с госзаказчиками
        (за вычетом коммерческих условий), портфолио поставок по тендерам
        с 2001&nbsp;года.
      </p>
    </section>
  );
}

export { Certificates as default };
