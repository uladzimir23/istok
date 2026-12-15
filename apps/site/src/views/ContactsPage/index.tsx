import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { PageHeader } from "@/shared/ui/PageHeader";
import { LeadForm } from "@/widgets/LeadForm";
import { SectionDivider } from "@/widgets/SectionDivider";
import { SITE } from "@/shared/lib/seo";
import styles from "./contacts.module.scss";

export const metadata = {
  title: "Контакты",
  description: "Связаться с фабрикой «Исток-мебель» — телефон, email, адрес производства.",
};

export default function ContactsPage() {
  return (
    <PageShell crumbs={[{ label: "Контакты" }]}>
      <PageHeader
        eyebrow="Контакты"
        title={<>Связаться<br/>с фабрикой</>}
        description="Напишите менеджеру или позвоните — ответим в рабочее время (пн–пт, 8:00–17:00)."
      />

      <div className={styles.wrap}>
        {/* Info column */}
        <div className={styles.infoCol}>
          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Адрес производства</span>
            <p className={styles.infoAddress}>
              {SITE.address.streetAddress}<br />
              {SITE.address.addressLocality}, {SITE.address.addressRegion}<br />
              {SITE.address.postalCode}
            </p>
          </div>

          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Телефоны</span>
            <div className={styles.phones}>
              <div className={styles.phoneRow}>
                <a href={`tel:${SITE.phone.replace(/[\s-]/g, "")}`} className={styles.phoneLink}>
                  {SITE.phone}
                </a>
                <span className={styles.phoneTag}>{SITE.phoneLabel}</span>
              </div>
              <div className={styles.phoneRow}>
                <a href={`tel:${SITE.phoneAlt.replace(/[\s-]/g, "")}`} className={styles.phoneLink}>
                  {SITE.phoneAlt}
                </a>
                <span className={styles.phoneTag}>{SITE.phoneAltLabel}</span>
              </div>
            </div>
          </div>

          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Email</span>
            <a href={`mailto:${SITE.email}`} className={styles.emailLink}>
              {SITE.email}
            </a>
          </div>

          <div className={styles.infoBlock}>
            <span className={styles.infoLabel}>Мессенджеры и соцсети</span>
            <div className={styles.messengers}>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={styles.messengerBtn}>
                Instagram
              </a>
              <a href={SITE.telegram} target="_blank" rel="noopener noreferrer" className={styles.messengerBtn}>
                Telegram
              </a>
              <a href={SITE.viber} className={styles.messengerBtn}>
                Viber
              </a>
            </div>
          </div>
        </div>

        {/* Form column */}
        <div className={styles.formCol}>
          <h2 className={styles.formTitle}>Оставить заявку</h2>
          <p className={styles.formSub}>Опишите задачу — менеджер свяжется и уточнит детали.</p>
          <LeadForm source="contacts" />
        </div>
      </div>
    </PageShell>
  );
}
