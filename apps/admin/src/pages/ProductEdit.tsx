import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { pb } from "../lib/pb";
import { removeRecord } from "../lib/crud";
import { productUrl } from "../lib/site";
import { triggerRebuild, hasRebuildUrl } from "../lib/rebuild";
import { useUnsavedGuard } from "../hooks/useUnsavedGuard";
import { SizesEditor } from "../components/SizesEditor";
import { ColorsEditor } from "../components/ColorsEditor";
import { PhotoUploader } from "../components/PhotoUploader";
import { AiRenderButton } from "../components/AiRenderButton";
import {
  CATEGORY_LABEL,
  ProductEdit as Schema,
  type ProductEditValues,
  type ProductRecord,
  type Size,
  type Color,
} from "../lib/types";
import styles from "./ProductEdit.module.scss";

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export function ProductEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const [rec, setRec] = useState<ProductRecord | null>(null);
  const [matText, setMatText] = useState("");
  const [optText, setOptText] = useState("");
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductEditValues>({ resolver: zodResolver(Schema) });

  useUnsavedGuard(isDirty);
  const category = watch("category");

  useEffect(() => {
    if (!id) return;
    pb.collection("products")
      .getOne<ProductRecord>(id)
      .then((r) => {
        setRec(r);
        setMatText((r.materials ?? []).join("\n"));
        setOptText((r.options ?? []).join("\n"));
        setSizes(r.sizes ?? []);
        setColors(r.colors ?? []);
        reset({
          name: r.name,
          category: r.category,
          brand: r.brand,
          summary: r.summary ?? "",
          priceByn: r.priceByn ?? 0,
          published: r.published,
          materials: r.materials ?? [],
          options: r.options ?? [],
        });
      })
      .catch(() => setError("Не удалось загрузить товар"));
  }, [id, reset]);

  if (error && !rec) return <p className={styles.error}>{error}</p>;
  if (!rec) return <p className={styles.muted}>Загрузка…</p>;

  const onSubmit = handleSubmit(async (v) => {
    setError("");
    try {
      await pb.collection("products").update(rec.id, {
        name: v.name,
        category: v.category,
        brand: v.brand,
        summary: v.summary,
        priceByn: v.priceByn,
        published: v.published,
        materials: lines(matText),
        options: lines(optText),
        sizes,
        colors,
      });
      if (v.published && hasRebuildUrl()) {
        setSavedMsg("✓ Сохранено · пересборка запущена…");
        await triggerRebuild();
      } else {
        setSavedMsg("✓ Сохранено");
      }
      setTimeout(() => setSavedMsg(""), 3500);
    } catch {
      setError("Ошибка сохранения");
    }
  });

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.head}>
        <Link to="/" className={styles.back}>
          ← Все товары
        </Link>
        <span className={styles.headRight}>
          {(() => {
            const url = productUrl(rec.category, rec.slug, rec.hero?.src ?? "");
            return url ? (
              <a className={styles.preview} href={url} target="_blank" rel="noreferrer">
                Открыть на сайте ↗
              </a>
            ) : null;
          })()}
          <span className={styles.badge}>
            {CATEGORY_LABEL[rec.category]} · {rec.slug}
          </span>
        </span>
      </div>

      <label className={styles.field}>
        Название
        <input className={styles.input} {...register("name")} />
        {errors.name && <span className={styles.err}>{errors.name.message}</span>}
      </label>

      <div className={styles.row2}>
        <label className={styles.field}>
          Категория
          <select className={styles.input} {...register("category")}>
            <option value="chairs">Кресла</option>
            <option value="cabinets">Корпусная</option>
            <option value="spalnya">Спальня</option>
          </select>
        </label>
        <label className={styles.field}>
          Бренд
          <select className={styles.input} {...register("brand")}>
            <option value="istok">Исток</option>
          </select>
        </label>
      </div>

      <label className={styles.field}>
        Краткое описание
        <textarea className={styles.textarea} rows={2} {...register("summary")} />
        {errors.summary && <span className={styles.err}>{errors.summary.message}</span>}
      </label>

      <div className={styles.row2}>
        <label className={styles.field}>
          Цена, BYN <span className={styles.hint}>(0 — «по запросу»)</span>
          <input
            className={styles.input}
            type="number"
            min={0}
            {...register("priceByn", { valueAsNumber: true })}
          />
          {errors.priceByn && <span className={styles.err}>{errors.priceByn.message}</span>}
        </label>

        <label className={styles.checkbox}>
          <input type="checkbox" {...register("published")} />
          Опубликован
        </label>
      </div>

      <div className={styles.row2}>
        <label className={styles.field}>
          Материалы <span className={styles.hint}>(по одному в строке)</span>
          <textarea
            className={styles.textarea}
            rows={4}
            value={matText}
            onChange={(e) => setMatText(e.target.value)}
          />
        </label>
        <label className={styles.field}>
          Опции <span className={styles.hint}>(по одному в строке)</span>
          <textarea
            className={styles.textarea}
            rows={4}
            value={optText}
            onChange={(e) => setOptText(e.target.value)}
          />
        </label>
      </div>

      <div className={styles.field}>
        Фото
        <PhotoUploader recordId={rec.id} initial={rec.photos ?? []} />
        <AiRenderButton productId={rec.id} name={rec.name} />
      </div>

      <div className={styles.field}>
        Размеры
        <SizesEditor value={sizes} onChange={setSizes} withBed={category === "spalnya"} />
      </div>

      <div className={styles.field}>
        Цвета
        <ColorsEditor value={colors} onChange={setColors} />
      </div>

      <p className={styles.note}>
        Изменения появятся на сайте после нажатия «Опубликовать» (пересборка).
      </p>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <button className={styles.save} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Сохранение…" : "Сохранить"}
        </button>
        {savedMsg && <span className={styles.ok}>{savedMsg}</span>}
        <button
          type="button"
          className={styles.delete}
          onClick={async () => {
            if (!confirm(`Удалить «${rec.name}»? Это необратимо.`)) return;
            await removeRecord("products", rec.id);
            nav("/");
          }}
        >
          Удалить
        </button>
      </div>
    </form>
  );
}
