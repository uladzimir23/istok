"use client";

import { useEffect, useState } from "react";
import { MSG } from "@/shared/lib/messages";
import styles from "./CookieBanner.module.scss";

const LS_KEY = "cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!localStorage.getItem(LS_KEY)) setVisible(true);
  }, []);

  const accept = () => { localStorage.setItem(LS_KEY, "accepted"); setVisible(false); };
  const decline = () => { localStorage.setItem(LS_KEY, "declined"); setVisible(false); };

  if (!visible) return null;

  return (
    <div className={styles.banner} role="region" aria-label="Уведомление о cookies">
      <div className={styles.inner}>
        <div className={styles.text}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Cookies
          </p>
          <p className={styles.body}>
            Мы используем файлы cookie для улучшения работы сайта. Продолжая
            использование, вы соглашаетесь с нашей{" "}
            <a href="/privacy/" className={styles.link}>политикой конфиденциальности</a>.
          </p>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnAccept} onClick={accept}>
            {MSG.ARIA_ACCEPT}
          </button>
          <button className={styles.btnDecline} onClick={decline}>
            {MSG.ARIA_DECLINE}
          </button>
        </div>
      </div>
    </div>
  );
}

export { CookieBanner as default };
