import Link from "next/link";
import { CategoryNav } from "@/widgets/CategoryNav";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import styles from "./PageHeader.module.scss";

interface Tab {
  id: string;
  label: string;
  count: number;
}

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  cta?: { label: string; href: string };
  tabs?: Tab[];
  tabsEyebrow?: string;
}

export function PageHeader({ eyebrow, title, description, cta, tabs, tabsEyebrow }: Props) {
  const hasTabs = tabs && tabs.length > 0;

  return (
    <>
      <div className={styles.header}>
        <div className={styles.inner}>
          <div className={styles.left}>
            {eyebrow && (
              <p className={styles.eyebrow}>
                <span className={styles.dot} aria-hidden="true" />
                {eyebrow}
              </p>
            )}
            <h1 className={styles.title}>{title}</h1>
            {description && <p className={styles.lede}>{description}</p>}
          </div>

          {cta && (
            <div className={styles.right}>
              <Link href={cta.href} className={styles.ctaBtn}>
                {cta.label}
                <ArrowIcon variant="chevron" direction="right" size="0.85em" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {hasTabs && (
        <div className={styles.tabsBar}>
          <CategoryNav tabs={tabs} eyebrow={tabsEyebrow} />
        </div>
      )}
    </>
  );
}
