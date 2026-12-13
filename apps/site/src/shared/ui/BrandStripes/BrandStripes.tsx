import styles from "./BrandStripes.module.scss";

type Variant = "accent" | "muted" | "ghost" | "gradient";
type Size = "sm" | "md" | "lg" | "xl";

interface Props {
  variant?: Variant;
  size?: Size | number;
  className?: string;
}

const SIZE_MAP: Record<Size, number> = { sm: 20, md: 32, lg: 52, xl: 80 };

// ViewBox "0 0 41 44": 3 параллельных диагональных полосы
// Угол ~74° от горизонтали, ширина полосы 5, зазор 7, смещение dx=12
const PATHS = [
  "M 0 44 L 5 44 L 17 0 L 12 0 Z",
  "M 12 44 L 17 44 L 29 0 L 24 0 Z",
  "M 24 44 L 29 44 L 41 0 L 36 0 Z",
];

const GRAD_ID = "bsg";

export function BrandStripes({ variant = "accent", size = "md", className }: Props) {
  const w = typeof size === "number" ? size : SIZE_MAP[size];
  const isGradient = variant === "gradient";

  return (
    <svg
      viewBox="0 0 41 44"
      width={w}
      aria-hidden="true"
      className={[styles.root, styles[variant], className].filter(Boolean).join(" ")}
    >
      {isGradient && (
        <defs>
          <linearGradient id={GRAD_ID} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-accent)" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      {PATHS.map((d, i) => (
        <path key={i} d={d} fill={isGradient ? `url(#${GRAD_ID})` : "currentColor"} />
      ))}
    </svg>
  );
}
