import { useEffect, useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  Sheet,
  FormCard,
  FormField,
  Input,
  Textarea,
  Switch,
  Button,
  DropZone,
  Divider,
  toast,
} from "@istok/design-system";
import {
  updateProject,
  uploadProjectPhoto,
  type ProjectRow,
} from "@/shared/lib/readers/projects";
import { PhotoGrid } from "@/shared/ui/PhotoGrid";
import styles from "./ProjectSheet.module.scss";

interface Props {
  row: ProjectRow | null;
  onClose: () => void;
}

export function ProjectSheet({ row, onClose }: Props) {
  const qc = useQueryClient();
  const r = row?.raw;

  const [objectType, setObjectType] = useState("");
  const [city, setCity] = useState("");
  const [year, setYear] = useState("");
  const [summary, setSummary] = useState("");
  const [published, setPublished] = useState(true);

  useEffect(() => {
    if (!r) return;
    setObjectType(String(r["objectType"] ?? ""));
    setCity(String(r["city"] ?? ""));
    setYear(r["year"] ? String(r["year"]) : "");
    setSummary(String(r["summary"] ?? ""));
    setPublished(Boolean(r["published"] ?? true));
  }, [r]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateProject(String(r!["id"]), {
        objectType: objectType.trim() || undefined,
        city: city.trim() || undefined,
        year: year ? Number(year) : undefined,
        summary: summary.trim() || undefined,
        published,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Сохранено");
      onClose();
    },
    onError: () => toast.error("Не удалось сохранить"),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: FileList) => uploadProjectPhoto(String(r!["id"]), files[0]),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Фото обновлено");
    },
    onError: () => toast.error("Ошибка загрузки фото"),
  });

  if (!row || !r) return null;

  const photoFile = r["photo"] as string | undefined;
  const pbUrl = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";

  return (
    <Sheet
      open
      title={`${r["objectType"] ?? "Проект"}, ${r["city"] ?? ""}`}
      subtitle={String(r["slug"] ?? "")}
      onClose={onClose}
      size="lg"
    >
      <div className={styles.body}>
        <FormCard title="Основное">
          <FormField label="Тип объекта">
            <Input value={objectType} onChange={(e) => setObjectType(e.target.value)} placeholder="ДК, КЗ, театр…" />
          </FormField>
          <FormField label="Город">
            <Input value={city} onChange={(e) => setCity(e.target.value)} />
          </FormField>
          <FormField label="Год">
            <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
          </FormField>
          <FormField label="Описание">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              placeholder="До 400 символов"
            />
          </FormField>
          <FormField label="Опубликован">
            <Switch checked={published} onChange={setPublished} />
          </FormField>
        </FormCard>

        <Divider />

        <FormCard title="Фото">
          {photoFile && (
            <PhotoGrid
              photos={[photoFile]}
              getUrl={(f) => `${pbUrl}/api/files/projects/${r["id"]}/${f}?thumb=120x120`}
            />
          )}
          <DropZone
            accept="image/*"
            onFiles={(files) => uploadMutation.mutate(files)}
            title={uploadMutation.isPending ? "Загрузка…" : photoFile ? "Заменить фото" : "Добавить фото"}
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
