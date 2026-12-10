import { asset } from "@/shared/lib/assetPath";
import styles from "./SectionDivider.module.scss";

export function SectionDivider() {
  return (
    <div className={styles.host} aria-hidden="true">
      <div className={styles.root}>
        <img src={asset("/brand/mark-gray-outline.svg")} className={styles.mark} alt="" />
        <span className={styles.line} />
        <img src={asset("/brand/mark-gray-outline.svg")} className={styles.mark} alt="" />
      </div>
    </div>
  );
}
