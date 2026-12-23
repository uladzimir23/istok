import type { ReactNode } from 'react';
import styles from './Repeater.module.scss';

export interface RepeaterProps<T> {
  value: T[];
  onChange: (v: T[]) => void;
  newItem: () => T;
  renderItem: (
    item: T,
    onChange: (v: T) => void,
    onRemove: () => void,
    index: number,
  ) => ReactNode;
  addLabel?: string;
  emptyLabel?: string;
}

export function Repeater<T,>({
  value,
  onChange,
  newItem,
  renderItem,
  addLabel = '+ Добавить',
  emptyLabel,
}: RepeaterProps<T>) {
  const handleChange = (index: number, item: T) => {
    const next = [...value];
    next[index] = item;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.repeater}>
      {value.length === 0 && emptyLabel && (
        <span className={styles.empty}>{emptyLabel}</span>
      )}
      {value.map((item, i) => (
        <div key={i} className={styles.item}>
          <button
            type="button"
            className={styles.removeBtn}
            onClick={() => handleRemove(i)}
            title="Удалить"
            aria-label="Удалить элемент"
          >
            ×
          </button>
          {renderItem(item, (v) => handleChange(i, v), () => handleRemove(i), i)}
        </div>
      ))}
      <button
        type="button"
        className={styles.addBtn}
        onClick={() => onChange([...value, newItem()])}
      >
        {addLabel}
      </button>
    </div>
  );
}
