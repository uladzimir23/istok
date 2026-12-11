import styles from "./PageStrips.module.scss";

// "ready" — полосы примонтированы в scaleY(0), ждут первого rAF перед "closing"
export type StripsPhase = "idle" | "ready" | "closing" | "open" | "opening";

const COUNT = 12;

export function PageStrips({ phase }: { phase: StripsPhase }) {
  if (phase === "idle") return null;

  const phaseClass = phase !== "ready" ? styles[phase] : "";

  return (
    <div
      className={`${styles.strips} ${phaseClass}`}
      aria-hidden="true"
    >
      {Array.from({ length: COUNT }, (_, i) => (
        <div
          key={i}
          className={styles.strip}
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      <div className={styles.brand}>
        <img
          src="/images/brand/logo-original.svg"
          alt=""
          className={styles.brandLogo}
        />
      </div>
    </div>
  );
}
