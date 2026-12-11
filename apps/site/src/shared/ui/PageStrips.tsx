import styles from "./PageStrips.module.scss";

export type StripsPhase = "idle" | "closing" | "open" | "opening";

const COUNT = 12;

export function PageStrips({ phase }: { phase: StripsPhase }) {
  if (phase === "idle") return null;

  return (
    <div
      className={`${styles.strips} ${styles[phase]}`}
      aria-hidden="true"
    >
      {Array.from({ length: COUNT }, (_, i) => (
        <div
          key={i}
          className={styles.strip}
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
