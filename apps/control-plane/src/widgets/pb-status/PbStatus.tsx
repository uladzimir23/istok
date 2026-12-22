import type { PbHealth } from "@/shared/lib/usePbHealth";
import styles from "./PbStatus.module.scss";

interface Props {
  health: PbHealth;
  collapsed?: boolean;
}

export function PbStatus({ health, collapsed }: Props) {
  const { status, latencyMs, error, lastChecked, check } = health;

  const dot = status === "ok" ? styles.dotOk : status === "error" ? styles.dotError : styles.dotChecking;
  const label =
    status === "ok"
      ? latencyMs !== null ? `PB · ${latencyMs}ms` : "PB · ok"
      : status === "error"
      ? "PB · offline"
      : "PB · …";

  const title = error
    ? `Ошибка: ${error}\nURL: ${import.meta.env.VITE_PB_URL ?? "http://localhost:8090"}`
    : lastChecked
    ? `OK · ${latencyMs}ms\n${lastChecked.toLocaleTimeString()}`
    : "Проверка…";

  return (
    <button
      type="button"
      className={styles.root}
      title={title}
      onClick={check}
      aria-label={`PocketBase: ${status}`}
    >
      <span className={`${styles.dot} ${dot}`} />
      {!collapsed && <span className={styles.label}>{label}</span>}
      {!collapsed && error && (
        <span className={styles.errText}>{error}</span>
      )}
    </button>
  );
}
