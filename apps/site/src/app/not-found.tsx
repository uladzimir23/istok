import Link from "next/link";
import { Wordmark } from "@/shared/ui/Logo";
import styles from "./not-found.module.scss";

export const metadata = {
  title: "Страница не найдена — Исток-мебель",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className={styles.root}>
      <div className={styles.frame}>
        <Wordmark className={styles.wordmark} />
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Страница не найдена</h1>
        <p className={styles.body}>
          Возможно, ссылка устарела или адрес был изменён. Проверьте адрес или
          вернитесь на главную — там весь актуальный каталог.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            На главную
          </Link>
          <Link href="/kresla/" className={styles.secondary}>
            Каталог кресел
          </Link>
          <Link href="/korpusnaya/" className={styles.secondary}>
            Корпусная мебель
          </Link>
          <Link href="/spalnya/" className={styles.secondary}>
            Мебель для спальни
          </Link>
        </div>
      </div>
    </main>
  );
}
