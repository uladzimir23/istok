import { Input } from '../../../primitives/Input/Input.tsx';
import { Select } from '../../../primitives/Select/Select.tsx';
import styles from './MediaItemInput.module.scss';

export interface MediaItemValue {
  src: string;
  alt: string;
  type: 'photo' | 'render' | 'diagram';
}

export interface MediaItemInputProps {
  value: MediaItemValue;
  onChange: (v: MediaItemValue) => void;
  thumbUrl?: string;
}

const TYPE_OPTIONS = [
  { value: 'photo', label: 'Фото' },
  { value: 'render', label: 'Рендер' },
  { value: 'diagram', label: 'Схема' },
];

export function MediaItemInput({ value, onChange, thumbUrl }: MediaItemInputProps) {
  const set = (k: keyof MediaItemValue, v: string) =>
    onChange({ ...value, [k]: v });

  return (
    <div className={styles.wrap}>
      <div className={styles.mainRow}>
        {thumbUrl ? (
          <img src={thumbUrl} className={styles.thumb} alt={value.alt || ''} />
        ) : (
          <div className={styles.thumbEmpty} aria-hidden="true" />
        )}
        <div className={styles.fields}>
          <Input
            value={value.src}
            onChange={(e) => set('src', e.target.value)}
            placeholder="имя-файла.jpg или URL"
          />
          <Input
            value={value.alt}
            onChange={(e) => set('alt', e.target.value)}
            placeholder="Alt-текст"
          />
        </div>
        <div className={styles.typeWrap}>
          <Select
            value={value.type}
            onChange={(v) => set('type', v)}
            options={TYPE_OPTIONS}
          />
        </div>
      </div>
    </div>
  );
}
