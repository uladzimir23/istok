import { Reveal } from "@/shared/ui/Reveal";
import { CountUp } from "@/shared/ui/CountUp";
import { BrandStripes } from "@/shared/ui/BrandStripes";
import { asset } from "@/shared/lib/assetPath";
import styles from "./GovClients.module.scss";

// ── Stats ─────────────────────────────────────────────────────────────────────

interface Stat {
  value?: number;
  suffix?: string;
  raw?: string;
  label: string;
  note?: string;
}

const STATS: Stat[] = [
  { value: 25,        label: "лет производства",   note: "с 2001 года"            },
  { raw:   "≈⅓",     label: "залов РБ",            note: "по госзаказу на кресла" },
  { raw:   "СНГ+ЕС", label: "география поставок",  note: "за пределами Беларуси"  },
];

// ── Clients ───────────────────────────────────────────────────────────────────

interface Client {
  abbr: string;
  name: string;
  city: string;
  logo?: string;
}

const CLIENTS: Client[] = [
  { abbr: "МВД",  name: "МВД Республики Беларусь",        city: "управления по всей РБ",                      logo: "mvd-rb.svg"      },
  { abbr: "МЧС",  name: "МЧС Республики Беларусь",        city: "управления по всей РБ",                      logo: "mchs-rb.svg"     },
  { abbr: "БЖД",  name: "Белорусская железная дорога",     city: "вокзалы и объекты РБ",                       logo: "bzhd.svg"        },
  { abbr: "БН",   name: "Белоруснефть",                    city: "корпоративные объекты",                      logo: "belorusneft.svg" },
  { abbr: "ВС",   name: "Верховный суд РБ",                city: "Минск",                                      logo: "gerb-rb.svg"     },
  { abbr: "КС",   name: "Конституционный суд РБ",          city: "Минск",                                      logo: "gerb-rb.svg"     },
  { abbr: "ОИ",   name: "Областные и районные исполкомы",  city: "6 областей РБ",                              logo: "gerb-rb.svg"     },
  { abbr: "БТБ",  name: "Большой театр Беларуси",          city: "Минск"                                                               },
  { abbr: "ДР",   name: "Дворец Республики",               city: "Минск"                                                               },
  { abbr: "БГФ",  name: "Государственная филармония",      city: "Минск"                                                               },
  { abbr: "КТ",   name: "Купаловский театр",               city: "Минск"                                                               },
  { abbr: "ОТ",   name: "Областные театры",                city: "Брест · Гродно · Гомель · Витебск · Могилёв"                        },
];

// ── Component ─────────────────────────────────────────────────────────────────

export function GovClients() {
  return (
    <section className={styles.section} aria-labelledby="govclients-h2">
      <Reveal className={styles.headRow}>
        <p className={styles.lede}>
          Кресла «Исток» установлены в судах, управлениях МВД и МЧС,
          исполкомах, на объектах ТЭЦ, в театрах и дворцах культуры.
          Примерно каждый третий государственный зал Беларуси — наш заказчик.
        </p>
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Государственные заказчики
          </p>
          <h2 id="govclients-h2" className={styles.title}>
            Залы, которые нам&nbsp;доверяют
          </h2>
        </header>
      </Reveal>

      {/* Stats strip */}
      <ul className={styles.stats} aria-label="Факты о фабрике">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 80}>
            <li className={styles.statItem}>
              <BrandStripes variant="muted" size="sm" className={styles.statDecor} />
              <span className={styles.statValue}>
                {s.value !== undefined
                  ? <CountUp to={s.value} duration={1100} suffix={s.suffix} />
                  : s.raw}
              </span>
              <span className={styles.statLabel}>{s.label}</span>
              {s.note && <span className={styles.statNote}>{s.note}</span>}
            </li>
          </Reveal>
        ))}
      </ul>

      {/* Logo grid */}
      <ul className={styles.grid} aria-label="Список заказчиков">
        {CLIENTS.map((c, i) => (
          <Reveal key={c.abbr + c.city} delay={i * 40}>
            <li className={styles.cell}>
              <div className={styles.logoWrap} aria-hidden="true">
                {c.logo ? (
                  <img
                    src={asset(`/images/clients/${c.logo}`)}
                    alt=""
                    className={styles.logoImg}
                    loading="lazy"
                  />
                ) : (
                  <span className={styles.monogram}>{c.abbr}</span>
                )}
              </div>
              <p className={styles.name}>{c.name}</p>
              <p className={styles.city}>{c.city}</p>
            </li>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export { GovClients as default };
