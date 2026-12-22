import type { ReactNode } from 'react';
import { DatePicker } from './DatePicker.tsx';
import { TimePicker } from './TimePicker.tsx';
import styles from './DateTimePickerField.module.scss';

export interface DateTimePickerFieldProps {
  /** ISO 8601 datetime string "YYYY-MM-DDTHH:mm" or null */
  value?: string | null;
  onChange?: (value: string | null) => void;
  label?: ReactNode;
  disabled?: boolean;
  timeStep?: number;
  placeholder?: string;
}

function parseISO(iso: string | null | undefined): { date: Date | null; time: string | null } {
  if (!iso) return { date: null, time: null };
  const [datePart, timePart] = iso.split('T');
  if (!datePart) return { date: null, time: null };
  const [year, month, day] = datePart.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const time = timePart ? timePart.slice(0, 5) : null;
  return { date, time };
}

function toISO(date: Date | null, time: string | null): string | null {
  if (!date) return null;
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const datePart = `${y}-${mo}-${d}`;
  if (!time) return `${datePart}T00:00`;
  return `${datePart}T${time}`;
}

export function DateTimePickerField({
  value,
  onChange,
  label,
  disabled,
  timeStep = 15,
}: DateTimePickerFieldProps) {
  const { date, time } = parseISO(value);

  function handleDateChange(newDate: Date | null) {
    onChange?.(toISO(newDate, time));
  }

  function handleTimeChange(newTime: string | null) {
    if (!date) return;
    onChange?.(toISO(date, newTime));
  }

  return (
    <div className={styles.root}>
      {label && <div className={styles.label}>{label}</div>}
      <div className={styles.row}>
        <DatePicker
          value={date}
          onChange={handleDateChange}
          disabled={disabled}
        />
        <TimePicker
          value={time}
          onChange={handleTimeChange}
          disabled={disabled || !date}
          step={timeStep}
        />
      </div>
    </div>
  );
}
