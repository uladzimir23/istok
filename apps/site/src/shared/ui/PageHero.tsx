import Image from "next/image";
import clsx from "clsx";
import { SplitText } from "@/shared/ui/SplitText";
import { asset } from "@/shared/lib/assetPath";
import { CategoryNav, type CategoryNavTab } from "@/widgets/CategoryNav";
import styles from "./PageHero.module.scss";

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  tabs?: CategoryNavTab[];
  tabsEyebrow?: string;
}

export function PageHero({ eyebrow, title, description, image, imageAlt, tabs, tabsEyebrow }: Props) {
  return (
    <>
      <section className={clsx(styles.hero, image && styles.hasImage)}>
        {image && (
          <div className={styles.bg} aria-hidden={imageAlt ? undefined : "true"}>
            <Image
              src={asset(image)}
              alt={imageAlt ?? ""}
              fill
              priority
              sizes="100vw"
              className={styles.bgImg}
            />
            <div className={styles.scrim} />
          </div>
        )}
        <div className={styles.inner}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.title}>
            <SplitText text={title} immediate />
          </h1>
          {description && <p className={styles.description}>{description}</p>}
        </div>
      </section>
      {tabs && tabs.length > 0 && (
        <div className={styles.tabsBar}>
          <CategoryNav tabs={tabs} eyebrow={tabsEyebrow} />
        </div>
      )}
    </>
  );
}
