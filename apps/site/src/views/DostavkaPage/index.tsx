import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { PageHeader } from "@/shared/ui/PageHeader";
import { CTABand } from "@/widgets/CTABand";
import { SectionDivider } from "@/widgets/SectionDivider";
import styles from "./DostavkaPage.module.scss";

export const metadata = {
  title: "Доставка и оплата",
  description: "Условия доставки мебели по Беларуси и СНГ. Самовывоз, монтаж, безналичный расчёт.",
};

const ZONES = [
  {
    num: "01",
    title: "Минск и область",
    desc: "Собственным транспортом или транспортной компанией по выбору заказчика.",
    meta: "1–3 дня после готовности",
  },
  {
    num: "02",
    title: "Вся Беларусь",
    desc: "Собственным транспортом или транспортной компанией по выбору заказчика.",
    meta: "3–7 дней",
  },
  {
    num: "03",
    title: "Россия и СНГ",
    desc: "Транспортными компаниями по согласованию. Оформляем CMR и товарно-транспортные документы.",
    meta: "по договорённости",
  },
  {
    num: "04",
    title: "Самовывоз",
    desc: "Бесплатно с производства в Березино по предварительной записи. Удобный подъезд для грузовых авто.",
    meta: "в любой рабочий день",
  },
];

const PAYMENTS = [
  {
    eyebrow: "Физические лица",
    title: "B2C",
    items: ["ЕРИП (доступно после регистрации в торговом реестре)"],
  },
  {
    eyebrow: "Юридические лица",
    title: "B2B",
    items: ["Безналичный расчёт по счёту", "Договор поставки", "Отсрочка платежа по согласованию"],
  },
  {
    eyebrow: "Госструктуры",
    title: "Госзаказ",
    items: ["Электронные торговые площадки (ЭТП)", "Прямой договор поставки", "Гарантийное письмо + спецификация"],
  },
];

const ASSEMBLY_FACTS = [
  { label: "Небольшие партии", value: "Сборка включена" },
  { label: "Крупные объекты", value: "По отдельному соглашению" },
  { label: "Зрительские кресла", value: "Монтаж бригадой" },
  { label: "Гарантия монтажа", value: "12 месяцев" },
];

export default function DostavkaPage() {
  return (
    <PageShell crumbs={[{ label: "Доставка и оплата" }]}>
      <PageHeader
        eyebrow="Логистика"
        title={<>Доставка<br/>и оплата</>}
        description="Возим по всей Беларуси и в страны СНГ. Сборка и монтаж по согласованию. Работаем с физлицами, юрлицами и по госзаказу."
      />

      <section className={styles.section} aria-labelledby="zones-h2">
        <h2 id="zones-h2" className={styles.sectionTitle}>Зоны доставки</h2>
        <div className={styles.zones}>
          {ZONES.map((z) => (
            <div key={z.num} className={styles.zone}>
              <span className={styles.zoneNum}>{z.num}</span>
              <p className={styles.zoneTitle}>{z.title}</p>
              <p className={styles.zoneDesc}>{z.desc}</p>
              <span className={styles.zoneMeta}>{z.meta}</span>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      <section className={styles.section} aria-labelledby="payment-h2">
        <h2 id="payment-h2" className={styles.sectionTitle}>Способы оплаты</h2>
        <div className={styles.payments}>
          {PAYMENTS.map((p) => (
            <div key={p.title} className={styles.payment}>
              <span className={styles.paymentEyebrow}>{p.eyebrow}</span>
              <p className={styles.paymentTitle}>{p.title}</p>
              <ul className={styles.paymentList}>
                {p.items.map((item) => (
                  <li key={item} className={styles.paymentItem}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <SectionDivider />

      <div className={styles.assembly}>
        <div>
          <h2 className={styles.assemblyTitle}>Сборка и монтаж</h2>
          <p className={styles.assemblyText}>
            Для крупной корпусной мебели и партий зрительских кресел сборка и монтаж
            выполняются нашей бригадой. Уточняйте условия у менеджера при оформлении заказа.
          </p>
        </div>
        <div className={styles.assemblyFacts}>
          {ASSEMBLY_FACTS.map((f) => (
            <div key={f.label} className={styles.assemblyFact}>
              <span className={styles.factLabel}>{f.label}</span>
              <span className={styles.factValue}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>

      <SectionDivider />
      <CTABand />
    </PageShell>
  );
}
