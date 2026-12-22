import { Sheet, Badge, Divider, Stack } from "@istok/design-system";
import type { LeadRow } from "@/shared/lib/readers/leads";
import styles from "./LeadSheet.module.scss";

const STATUS_LABEL: Record<string, string> = {
  new: "Новая",
  progress: "В работе",
  done: "Завершена",
};

const STATUS_VARIANT: Record<string, "warn" | "ok" | "neutral"> = {
  new: "warn",
  progress: "neutral",
  done: "ok",
};

interface Props {
  lead: LeadRow | null;
  onClose: () => void;
}

export function LeadSheet({ lead, onClose }: Props) {
  if (!lead) return null;
  const r = lead.raw;
  const status = String(r["status"] ?? "new");

  return (
    <Sheet open title="Заявка" subtitle={`#${String(r["id"]).slice(0, 8)}`} onClose={onClose} size="md">
      <div className={styles.body}>
        <div className={styles.row}>
          <span className={styles.label}>Статус</span>
          <Badge variant={STATUS_VARIANT[status] ?? "neutral"}>{STATUS_LABEL[status] ?? status}</Badge>
        </div>
        <Divider />

        <div className={styles.row}>
          <span className={styles.label}>Имя</span>
          <span>{String(r["name"] ?? "—")}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Телефон</span>
          <a href={`tel:${r["phone"]}`} className={styles.link}>{String(r["phone"] ?? "—")}</a>
        </div>
        {r["email"] && (
          <div className={styles.row}>
            <span className={styles.label}>Email</span>
            <a href={`mailto:${r["email"]}`} className={styles.link}>{String(r["email"])}</a>
          </div>
        )}
        {r["productSlug"] && (
          <div className={styles.row}>
            <span className={styles.label}>Товар</span>
            <span className={styles.code}>{String(r["productSlug"])}</span>
          </div>
        )}
        {r["source"] && (
          <div className={styles.row}>
            <span className={styles.label}>Источник</span>
            <span>{String(r["source"])}</span>
          </div>
        )}

        {r["message"] && (
          <>
            <Divider />
            <Stack gap={4}>
              <span className={styles.label}>Сообщение</span>
              <p className={styles.message}>{String(r["message"])}</p>
            </Stack>
          </>
        )}

        <Divider />
        <div className={styles.row}>
          <span className={styles.label}>Получена</span>
          <span className={styles.muted}>
            {r["created"] ? new Date(String(r["created"])).toLocaleString("ru-RU") : "—"}
          </span>
        </div>
      </div>
    </Sheet>
  );
}
