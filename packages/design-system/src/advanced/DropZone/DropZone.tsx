import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import styles from './DropZone.module.scss';

interface DropZoneProps {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: FileList) => void;
  title?: ReactNode;
  description?: ReactNode;
  browseLabel?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const DefaultIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);

// brand-lab .drop-zone canon — drag-drop upload с icon + title + browse.
export function DropZone({
  accept,
  multiple = false,
  onFiles,
  title = 'Drop files here',
  description,
  browseLabel = 'or browse',
  icon = <DefaultIcon />,
  className = '',
}: DropZoneProps) {
  const [dragover, setDragover] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragover(false);
    if (e.dataTransfer.files) onFiles(e.dataTransfer.files);
  };

  return (
    <label
      className={`${styles.zone} ${dragover ? styles.dragover : ''} ${className}`}
      onDragEnter={(e) => { e.preventDefault(); setDragover(true); }}
      onDragOver={(e) => { e.preventDefault(); setDragover(true); }}
      onDragLeave={(e) => { e.preventDefault(); setDragover(false); }}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => e.target.files && onFiles(e.target.files)}
      />
      <span className={styles.icon}>{icon}</span>
      <h4 className={styles.title}>{title}</h4>
      {description && <p className={styles.description}>{description}</p>}
      <span className={styles.browse}>{browseLabel}</span>
    </label>
  );
}
