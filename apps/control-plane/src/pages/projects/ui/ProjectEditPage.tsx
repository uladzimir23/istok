import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Callout,
  Divider,
  DropZone,
  FormCard,
  FormField,
  Input,
  Spinner,
  Switch,
  Textarea,
  toast,
} from "@istok/design-system";
import { PageHeader } from "@/widgets/page-header";
import { PhotoGrid } from "@/shared/ui/PhotoGrid";
import {
  getProject,
  updateProject,
  uploadProjectPhoto,
} from "@/shared/lib/readers/projects";
import styles from "./ProjectEditPage.module.scss";

export function ProjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: row, isLoading, error } = useQuery({
    queryKey: ["projects", id],
    queryFn: () => getProject(id!),
    enabled: !!id,
  });

  const r = row?.raw;

  const [objectType, setObjectType] = useState("");
  const [city, setCity] = useState("");
  const [year, setYear] = useState("");
  const [order, setOrder] = useState("");
  const [delivered, setDelivered] = useState("");
  const [summary, setSummary] = useState("");
  const [published, setPublished] = useState(true);

  useEffect(() => {
    if (!r) return;
    setObjectType(String(r["objectType"] ?? ""));
    setCity(String(r["city"] ?? ""));
    setYear(r["year"] ? String(r["year"]) : "");
    setOrder(r["order"] ? String(r["order"]) : "");
    setDelivered(String(r["delivered"] ?? ""));
    setSummary(String(r["summary"] ?? ""));
    setPublished(Boolean(r["published"] ?? true));
  }, [r]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateProject(String(r!["id"]), {
        objectType: objectType.trim() || undefined,
        city: city.trim() || undefined,
        year: year ? Number(year) : undefined,
        order: order ? Number(order) : undefined,
        delivered: delivered.trim() || undefined,
        summary: summary.trim() || undefined,
        published,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["projects", id] });
      toast.success("Сохранено");
      navigate("/projects");
    },
    onError: () => toast.error("Не удалось сохранить"),
  });

  const uploadMutation = useMutation({
    mutationFn: (files: FileList) => uploadProjectPhoto(String(r!["id"]), files[0]),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects", id] });
      toast.success("Фото обновлено");
    },
    onError: () => toast.error("Ошибка загрузки фото"),
  });

  if (isLoading) return <Spinner size="lg" />;
  if (error || !row || !r) {
    return (
      <Callout variant="danger" label="Не удалось загрузить проект">
        {String(error ?? "Запись не найдена")}
      </Callout>
    );
  }

  const photoFile = r["photo"] as string | undefined;
  const pbUrl = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";

  return (
    <>
      <PageHeader
        eyebrow={{ label: "Проекты", to: "/projects" }}
        title={`${r["objectType"] ?? "Проект"}, ${r["city"] ?? ""}`}
        meta={String(r["slug"] ?? "")}
      />

      {row.errors.length > 0 && (
        <Callout variant="warn" label="Ошибки валидации">
          {row.errors.join(" · ")}
        </Callout>
      )}

      <div className={styles.layout}>
        <div className={styles.main}>
          <FormCard title="Основное">
            <FormField label="Slug">
              <Input value={String(r["slug"] ?? "")} disabled />
            </FormField>
            <FormField label="Тип объекта">
              <Input value={objectType} onChange={(e) => setObjectType(e.target.value)} placeholder="ДК, КЗ, театр…" />
            </FormField>
            <FormField label="Город">
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </FormField>
            <FormField label="Год">
              <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
            </FormField>
            <FormField label="Поставлено">
              <Input value={delivered} onChange={(e) => setDelivered(e.target.value)} placeholder="120 кресел" />
            </FormField>
            <FormField label="Описание">
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={4}
                placeholder="До 400 символов"
              />
            </FormField>
          </FormCard>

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
        </div>

        <div className={styles.sidebar}>
          <FormCard title="Параметры">
            <FormField label="Порядок">
              <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} placeholder="1" />
            </FormField>
            <FormField label="Опубликован">
              <Switch checked={published} onChange={setPublished} />
            </FormField>
          </FormCard>

          <FormCard title="Метаданные">
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Создан</span>
              <span className={styles.metaMuted}>
                {r["created"] ? new Date(String(r["created"])).toLocaleDateString("ru-RU") : "—"}
              </span>
            </div>
            <Divider />
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Обновлён</span>
              <span className={styles.metaMuted}>
                {r["updated"] ? new Date(String(r["updated"])).toLocaleDateString("ru-RU") : "—"}
              </span>
            </div>
          </FormCard>
        </div>
      </div>

      <div className={styles.footer}>
        <Button variant="ghost" onClick={() => navigate("/projects")} disabled={saveMutation.isPending}>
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
    </>
  );
}
