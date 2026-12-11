interface Props {
  dir: "left" | "right";
  size?: number;
  strokeWidth?: number;
}

export function ChevronIcon({ dir, size = 20, strokeWidth = 1.75 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {dir === "left"
        ? <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
        : <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      }
    </svg>
  );
}
