import styles from "./PhotoGrid.module.scss";

interface Props {
  photos: string[];
  getUrl: (filename: string) => string;
}

export function PhotoGrid({ photos, getUrl }: Props) {
  return (
    <div className={styles.grid}>
      {photos.map((f) => (
        <a key={f} href={getUrl(f).replace("?thumb=120x120", "")} target="_blank" rel="noreferrer" className={styles.thumb}>
          <img src={getUrl(f)} alt="" loading="lazy" />
        </a>
      ))}
    </div>
  );
}
