import { useState } from "react";
import { Button, Callout } from "@istok/design-system";
import { PageHeader } from "@/widgets/page-header";
import styles from "./SettingsPage.module.scss";

type RebuildState = "idle" | "pending" | "ok" | "error";

export function SettingsPage() {
  const [state, setState] = useState<RebuildState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const rebuildUrl = import.meta.env.VITE_REBUILD_URL as string | undefined;

  const handleRebuild = async () => {
    if (!rebuildUrl) {
      setErrorMsg("VITE_REBUILD_URL не задан — обратитесь к разработчику.");
      setState("error");
      return;
    }
    setState("pending");
    setErrorMsg("");
    try {
      const res = await fetch(rebuildUrl, { method: "POST" });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      setState("ok");
    } catch (e) {
      setErrorMsg((e as Error).message);
      setState("error");
    }
  };

  return (
    <>
      <PageHeader title="Настройки" />

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Пересборка сайта</h3>
        <p className={styles.cardDesc}>
          Запускает сборку и публикацию сайта на сервере.
          Используйте после значительных изменений в товарах или проектах.
        </p>

        {state === "ok" && (
          <Callout variant="ok" label="Сборка запущена">
            GitHub Actions начал деплой. Сайт обновится через ~2 минуты.
          </Callout>
        )}

        {state === "error" && (
          <Callout variant="danger" label="Не удалось запустить сборку">
            {errorMsg}
          </Callout>
        )}

        <Button
          variant="primary"
          onClick={handleRebuild}
          disabled={state === "pending"}
        >
          {state === "pending" ? "Отправка запроса…" : "Пересобрать сайт"}
        </Button>

        {!rebuildUrl && (
          <p className={styles.hint}>
            Webhook не настроен. Задайте <code>VITE_REBUILD_URL</code> в <code>.env.local</code>.
          </p>
        )}
      </div>
    </>
  );
}
