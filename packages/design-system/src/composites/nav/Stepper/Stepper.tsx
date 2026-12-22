import styles from './Stepper.module.scss';

export interface StepperItem {
  label: string;
  status: 'done' | 'current' | 'pending';
}

interface StepperProps {
  steps: StepperItem[];
  className?: string;
}

const CheckGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

// brand-lab .onbo-stepper — horizontal progress с dot + label + connecting line.
export function Stepper({ steps, className = '' }: StepperProps) {
  return (
    <ol
      className={`${styles.stepper} ${className}`}
      style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}
    >
      {steps.map((step, i) => (
        <li key={i} className={`${styles.step} ${styles[step.status]}`}>
          <span className={styles.dot}>
            {step.status === 'done' ? <CheckGlyph /> : i + 1}
          </span>
          <span className={styles.label}>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
