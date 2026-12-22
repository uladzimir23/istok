import Link from "next/link";
import { Logo } from "@/shared/ui/Logo";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { BrandTicker } from "@/widgets/BrandTicker";
import { SITE } from "@/shared/lib/seo";
import { MSG } from "@/shared/lib/messages";
import styles from "./Footer.module.scss";

const CATALOG = [
  { href: "/katalog/", label: "Весь каталог" },
  { href: "/kresla/", label: "Театральные кресла" },
  { href: "/korpusnaya/", label: "Корпусная мебель" },
  { href: "/spalnya/", label: "Мебель для спальни" },
  { href: "/goszakaz/", label: "Госзаказ" },
];

const COMPANY = [
  { href: "/about/", label: "О фабрике" },
  { href: "/proekty/", label: "Проекты" },
  { href: "/contacts/", label: "Контакты" },
  { href: "/dostavka/", label: "Доставка и оплата" },
  { href: "/privacy/", label: "Политика конфиденциальности" },
];

export function Footer() {
  return (
    <footer className={styles.footer} aria-label="Подвал">
      <div className={styles.head}>
        <div className={styles.brand}>
          <img
            src="/images/brand/logo-original.svg"
            alt="Знак компании Исток"
            className={styles.emblem}
            width={48}
            height={29}
            aria-hidden="true"
          />
          <Logo size="lg" />
        </div>
        <Link href="/contacts/" className={styles.cta}>
          {MSG.CTA_REQUEST_QUOTE}
          <ArrowIcon variant="chevron" direction="right" size="0.85em" />
        </Link>
      </div>

      <div className={styles.grid}>
        <div className={styles.col}>
          <span className={styles.label}>Часы работы</span>
          <p>Пн–Пт · 9:00 — 18:00</p>
          <p>Сб · по согласованию</p>
          <p className={styles.colMeta}>Вс · выходной</p>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>Связь</span>
          <p>
            <span className={styles.phoneLabel}>{SITE.phoneLabel}</span>
            <a href={`tel:${SITE.phone.replace(/[^0-9+]/g, "")}`}>{SITE.phone}</a>
          </p>
          <p>
            <span className={styles.phoneLabel}>{SITE.phoneAltLabel}</span>
            <a href={`tel:${SITE.phoneAlt.replace(/[^0-9+]/g, "")}`}>{SITE.phoneAlt}</a>
          </p>
          <p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
          <p className={styles.colMeta}>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
              Instagram · Кресла
            </a>
            {" · "}
            <a href={SITE.instagramMebel} target="_blank" rel="noopener noreferrer">
              Instagram · Мебель
            </a>
          </p>
          <p className={styles.colMeta}>
            <a href={SITE.telegram} target="_blank" rel="noopener noreferrer">
              Telegram
            </a>
            {" · "}
            <a href={SITE.viber} target="_blank" rel="noopener noreferrer">
              Viber
            </a>
          </p>
        </div>

        <div className={`${styles.col} ${styles.colWide}`}>
          <span className={styles.label}>Адрес</span>
          <div className={styles.addrGrid}>
            <p>
              <strong>Производство</strong>
              <br />
              {SITE.address.streetAddress}
              <br />
              {SITE.address.addressLocality}
              <br />
              <span className={styles.colMeta}>
                {SITE.address.addressRegion}, {SITE.address.postalCode}
              </span>
            </p>
            <p>
              <strong>Юридический</strong>
              <br />
              {SITE.legalAddress.streetAddress}
              <br />
              <span className={styles.colMeta}>
                {SITE.legalAddress.addressLocality},{" "}
                {SITE.legalAddress.addressRegion},{" "}
                {SITE.legalAddress.postalCode}
              </span>
            </p>
          </div>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>Каталог</span>
          <ul className={styles.linkList}>
            {CATALOG.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.col}>
          <span className={styles.label}>Компания</span>
          <ul className={styles.linkList}>
            {COMPANY.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <p className={styles.copyright}>
          © {new Date().getFullYear()} {SITE.legal} · УНП {SITE.unp}
        </p>
        <p className={styles.bottomMeta}>
          <a href={SITE.url}>{SITE.url.replace(/^https?:\/\//, "")}</a>
          <span className={styles.bottomSep}>·</span>
          <a href="https://istokdoors.com" target="_blank" rel="noopener noreferrer">
            istokdoors.com
          </a>
        </p>
      </div>

      <div className={styles.tickerWrap}>
        <BrandTicker />
      </div>
    </footer>
  );
}

export { Footer as default };
