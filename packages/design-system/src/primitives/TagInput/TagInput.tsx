import { useRef, useState, type KeyboardEvent } from 'react';
import styles from './TagInput.module.scss';

export interface TagInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

function IconRemove() {
  return (
    <svg viewBox="0 0 16 16" width={8} height={8} fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M12 4L4 12M4 4l8 8" />
    </svg>
  );
}

export function TagInput({ value, onChange, placeholder, disabled }: TagInputProps) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setInput('');
  };

  const removeTag = (index: number) => onChange(value.filter((_, i) => i !== index));

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  return (
    <div className={styles.root} onClick={() => inputRef.current?.focus()}>
      {value.map((tag, i) => (
        <span key={i} className={styles.chip}>
          {tag}
          {!disabled && (
            <button
              type="button"
              className={styles.chipRemove}
              onMouseDown={(e) => { e.preventDefault(); removeTag(i); }}
              tabIndex={-1}
              aria-label={`Удалить ${tag}`}
            >
              <IconRemove />
            </button>
          )}
        </span>
      ))}
      {!disabled && (
        <input
          ref={inputRef}
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (input.trim()) addTag(input); }}
          placeholder={value.length === 0 ? placeholder : ''}
        />
      )}
    </div>
  );
}
