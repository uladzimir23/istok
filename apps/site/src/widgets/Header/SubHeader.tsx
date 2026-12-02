"use client";

import Link from "next/link";
import type { ChairMenuRow } from "@/widgets/MainMenu/MenuPreview";
import styles from "./SubHeader.module.scss";

interface Props {
  section: string;
  chairRows?: ChairMenuRow[];
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

// ── КРЕСЛА ───────────────────────────────────────────────────────────────────

function KreslaSection({ chairRows }: { chairRows: ChairMenuRow[] }) {
  return (
    <div className={styles.grid3}>
      <div className={styles.col}>
        <p className={styles.colLabel}>Модели</p>
        <div className={styles.chips}>
          {chairRows.map((r) => (
            <Link key={r.href} href={r.href} className={styles.chip}>
              {r.name}
            </Link>
          ))}
        </div>
        <Link href="/kresla/" className={styles.moreLink}>
          Все модели →
        </Link>
      </div>

      <div className={styles.col}>
        <p className={styles.colLabel}>Применение</p>
        <ul className={styles.simpleList}>
          <li>Театры и кинозалы</li>
          <li>Концертные залы</li>
          <li>Конференц-залы</li>
          <li>Учебные аудитории</li>
          <li>Парламентские залы</li>
        </ul>
      </div>

      <div className={styles.aside}>
        <p className={styles.asideTag}>B2B · Госзаказ</p>
        <p className={styles.asideDesc}>
          Собственное производство в Беларуси.
          Работаем с бюджетными организациями и госструктурами.
        </p>
        <Link href="/contacts/" className={styles.asideCta}>
          Запросить прайс →
        </Link>
      </div>
    </div>
  );
}

// ── КОРПУСНАЯ ─────────────────────────────────────────────────────────────────

const KORPUS_CATS = [
  { href: "/komody/", label: "Комоды", desc: "Корпусные, навесные, пристенные" },
  { href: "/stoly/", label: "Столы", desc: "Рабочие, переговорные, обеденные" },
  { href: "/stelazhi/", label: "Стеллажи", desc: "Открытые секционные системы" },
  { href: "/shkafy/", label: "Шкафы", desc: "Распашные и шкафы-купе" },
];

function KorpusnayaSection() {
  return (
    <div className={styles.grid4}>
      {KORPUS_CATS.map((c) => (
        <Link key={c.href} href={c.href} className={styles.catTile}>
          <span className={styles.catTileLabel}>{c.label}</span>
          <span className={styles.catTileDesc}>{c.desc}</span>
        </Link>
      ))}
    </div>
  );
}

// ── СПАЛЬНЯ ───────────────────────────────────────────────────────────────────

const ELIS_MODELS = ["М1", "М2", "М3", "М4", "М5", "М6", "М7", "М8"];

function SpalynyaSection() {
  return (
    <div className={styles.grid3}>
      <div className={styles.col}>
        <p className={styles.colLabel}>Детские кровати ELIS</p>
        <div className={styles.chips}>
          {ELIS_MODELS.map((m) => (
            <Link key={m} href="/spalnya/" className={styles.chip}>
              {m}
            </Link>
          ))}
        </div>
        <Link href="/spalnya/" className={styles.moreLink}>
          Смотреть коллекцию →
        </Link>
      </div>

      <div className={styles.col}>
        <p className={styles.colLabel}>О линейке</p>
        <ul className={styles.simpleList}>
          <li>Натуральное дерево (бук, береза)</li>
          <li>Возраст от 3 лет</li>
          <li>Опции: бортик, лестница, ящик</li>
          <li>Доставка по РБ и РФ</li>
        </ul>
      </div>

      <div className={styles.aside}>
        <p className={styles.asideTag}>ELIS-MEBEL</p>
        <p className={styles.asideDesc}>
          Суббренд «Исток-мебель» для семейного рынка.
          8 моделей кроватей для детей.
        </p>
      </div>
    </div>
  );
}

// ── ПРОЕКТЫ ───────────────────────────────────────────────────────────────────

const PROJECT_CATS = [
  { label: "Театры и концертные залы", count: "20+" },
  { label: "Учебные аудитории", count: "15+" },
  { label: "Конференц-залы", count: "10+" },
  { label: "Прочие объекты", count: "5+" },
];

function ProektySection() {
  return (
    <div className={styles.grid3}>
      <div className={styles.col}>
        <p className={styles.colLabel}>Категории объектов</p>
        <ul className={styles.countList}>
          {PROJECT_CATS.map((c) => (
            <li key={c.label}>
              <span>{c.label}</span>
              <span className={styles.countBadge}>{c.count}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.col}>
        <p className={styles.colLabel}>Регионы</p>
        <ul className={styles.simpleList}>
          <li>Минск и Минская область</li>
          <li>Брест, Гродно, Витебск</li>
          <li>Гомель, Могилёв</li>
          <li>Россия (по запросу)</li>
        </ul>
      </div>

      <div className={styles.aside}>
        <p className={styles.asideTag}>50+ объектов</p>
        <p className={styles.asideDesc}>
          Работаем с государственными, культурными
          и образовательными учреждениями с 1992 года.
        </p>
        <Link href="/proekty/" className={styles.asideCta}>
          Смотреть портфолио →
        </Link>
      </div>
    </div>
  );
}

// ── О ФАБРИКЕ ─────────────────────────────────────────────────────────────────

const ABOUT_FACTS = [
  { value: "1992", label: "Год основания" },
  { value: "Березино", label: "Производство" },
  { value: "50+", label: "Сотрудников" },
  { value: "B2B", label: "Формат работы" },
];

function AboutSection() {
  return (
    <div className={styles.factsRow}>
      {ABOUT_FACTS.map((f) => (
        <div key={f.label} className={styles.fact}>
          <span className={styles.factValue}>{f.value}</span>
          <span className={styles.factLabel}>{f.label}</span>
        </div>
      ))}
      <div className={styles.aside}>
        <p className={styles.asideDesc}>
          Производим мебель для корпоративных клиентов
          и государственных учреждений Беларуси.
        </p>
        <Link href="/about/" className={styles.asideCta}>О компании →</Link>
      </div>
    </div>
  );
}

// ── КОНТАКТЫ ─────────────────────────────────────────────────────────────────

function ContactsSection() {
  return (
    <div className={styles.contactsRow}>
      <div className={styles.contactItem}>
        <span className={styles.contactLabel}>Телефон</span>
        <a href="tel:+375295873440" className={styles.contactValue}>
          +375 29 587 34 40
        </a>
      </div>
      <div className={styles.contactItem}>
        <span className={styles.contactLabel}>Email</span>
        <a href="mailto:office@istokmebel.by" className={styles.contactValue}>
          office@istokmebel.by
        </a>
      </div>
      <div className={styles.contactItem}>
        <span className={styles.contactLabel}>Часы</span>
        <span className={styles.contactValue}>Пн–Пт, 9:00–18:00</span>
      </div>
      <div className={styles.contactItem}>
        <span className={styles.contactLabel}>Производство</span>
        <span className={styles.contactValue}>г. Березино, Минская обл.</span>
      </div>
      <div className={styles.contactItem}>
        <span className={styles.contactLabel}>Офис</span>
        <span className={styles.contactValue}>ул. Берёзовая, д. 3</span>
      </div>
      <Link href="/contacts/" className={styles.asideCta}>
        Все контакты →
      </Link>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

const SECTIONS_WITH_MENU = new Set([
  "/kresla/",
  "/korpusnaya/",
  "/spalnya/",
  "/proekty/",
  "/about/",
  "/contacts/",
]);

export function SubHeader({ section, chairRows = [], onMouseEnter, onMouseLeave }: Props) {
  if (!SECTIONS_WITH_MENU.has(section)) return null;

  return (
    <div
      className={styles.panel}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-label="Подменю"
    >
      {section === "/kresla/" && <KreslaSection chairRows={chairRows} />}
      {section === "/korpusnaya/" && <KorpusnayaSection />}
      {section === "/spalnya/" && <SpalynyaSection />}
      {section === "/proekty/" && <ProektySection />}
      {section === "/about/" && <AboutSection />}
      {section === "/contacts/" && <ContactsSection />}
    </div>
  );
}

export { SubHeader as default };
