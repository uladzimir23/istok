import { useState } from "react";
import { triggerRebuild, hasRebuildUrl } from "../lib/rebuild";
import styles from "./PublishButton.module.scss";

type State = "idle" | "busy" | "ok" | "err";

export function PublishButton() {
  const [state, setState] = useState<State>("idle");

  async function publish() {
    setState("busy");
    const ok = await triggerRebuild();
    setState(ok ? "ok" : "err");
    setTimeout(() => setState("idle"), 4000);
  }

  const label =
    state === "busy"
      ? "Публикация…"
      : state === "ok"
        ? "✓ Запущено"
        : state === "err"
          ? "Ошибка"
          : "Опубликовать";

  return (
    <button
      type="button"
      className={styles.btn}
      onClick={publish}
      disabled={!hasRebuildUrl() || state === "busy"}
      title={
        hasRebuildUrl()
          ? "Пересобрать сайт с текущими данными PB"
          : "Локально: bun pb:export && USE_PB=1 bun run build. На сервере — задайте VITE_REBUILD_URL."
      }
    >
      {label}
    </button>
  );
}
