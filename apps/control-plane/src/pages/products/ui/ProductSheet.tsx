import { useEffect, useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  Sheet,
  FormCard,
  FormField,
  Input,
  Textarea,
  Select,
  Switch,
  Button,
  DropZone,
  Divider,
  toast,
} from "@istok/design-system";
import {
  updateProduct,
  uploadProductPhotos,
  type ProductRow,
} from "@/shared/lib/readers/products";
import { PhotoGrid } from "@/shared/ui/PhotoGrid";
import styles from "./ProductSheet.module.scss";

const BADGE_OPTIONS = [
  { value: "", label: "Нет" },
  { value: "new", label: "Новинка" },
  { value: "hit", label: "Хит" },
  { value: "order-only", label: "Под заказ" },
];

interface Props {
  row: ProductRow | null;
  onClose: () => void;
}

export function ProductSheet({ row, onClose }: Props) {
  const qc = useQueryClient();
  const r = row?.raw;

  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [priceByn, setPriceByn] = useState("");
  const [badge, setBadge] = useState("");
  const [published, setPublished] = useState(true);

  useEffect(() => {
    if (!r) return;
    setName(String(r["name"] ?? ""));
    setSummary(String(r["summary"] ?? ""));
    setPriceByn(r["priceByn"] ? String(r["priceByn"]) : "");
    setBadge(String(r["badge"] ?? ""));
    setPublished(Boolean(r["published"] ?? true));
  }, [r]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateProduct(String(r!["id"]), {
        name: name.trim() || undefined,
        summary: summary.trim() || undefined,
        priceByn: priceByn ? Number(priceByn) : null,
        published,
        badge: (badge as "new" | "hit" | "order-only") || null,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Сохранено");
      onClose();
    },
    onError: () => toast.error("Не удалось сохранить"),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => uploadProductPhotos(String(r!["id"]), files),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Фото загружено");
    },
    onError: () => toast.error("Ошибка загрузки фото"),
  });

  if (!row || !r) return null;

  const photos = (r["photos"] as string[]) ?? [];
  const pbUrl = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";

  return (
    <Sheet
      open
      title={String(r["name"] ?? "Товар")}
      subtitle={String(r["slug"] ?? "")}
      onClose={onClose}
      size="lg"
    >
      <div className={styles.body}>
        <FormCard title="Основное">
          <FormField label="Название">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField label="Аннотация">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              placeholder="До 220 символов"
            />
          </FormField>
          <FormField label="Цена, BYN">
            <Input
              type="number"
              value={priceByn}
              onChange={(e) => setPriceByn(e.target.value)}
              placeholder="Оставьте пустым если нет цены"
            />
          </FormField>
          <FormField label="Бейдж">
            <Select
              value={badge}
              onChange={setBadge}
              options={BADGE_OPTIONS}
            />
          </FormField>
          <FormField label="Опубликован">
            <Switch checked={published} onChange={setPublished} />
          </FormField>
        </FormCard>

        <Divider />

        <FormCard title="Фотографии">
          {photos.length > 0 && (
            <PhotoGrid
              photos={photos}
              getUrl={(f) => `${pbUrl}/api/files/products/${r["id"]}/${f}?thumb=120x120`}
            />
          )}
          <DropZone
            accept="image/*"
            multiple
            onFiles={(files) => uploadMutation.mutate(Array.from(files))}
            title={uploadMutation.isPending ? "Загрузка…" : "Добавить фото"}
            browseLabel="или выберите файл"
          />
        </FormCard>

        <div className={styles.footer}>
          <Button variant="ghost" onClick={onClose} disabled={saveMutation.isPending}>
            Отмена
          </Button>
          <Button
            variant="primary"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? "Сохранение…" : "Сохранить"}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
