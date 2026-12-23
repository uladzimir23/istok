import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Badge,
  Button,
  Callout,
  ComboboxField,
  FieldRow,
  FormCard,
  FormField,
  HiCopy,
  HiLink,
  Input,
  Repeater,
  Select,
  Spinner,
  Switch,
  Textarea,
  toast,
} from "@istok/design-system";
import type { SelectFieldOption } from "@istok/design-system";
import { getLead, updateLead } from "@/shared/lib/readers/leads";
import { getProducts } from "@/shared/lib/readers/products";
import {
  type CartItemForm,
  cartToForm,
  cartFromForm,
  productPrice,
} from "./leadFormUtils";
import styles from "./LeadDetailPage.module.scss";

const STATUS_OPTIONS = [
  { value: "new",       label: "Новая" },
  { value: "progress",  label: "В работе" },
  { value: "ordered",   label: "Заказ оформлен" },
  { value: "paid",      label: "Оплачено" },
  { value: "done",      label: "Завершена" },
  { value: "cancelled", label: "Отменена" },
];

const STATUS_VARIANT: Record<string, "warn" | "ok" | "neutral" | "danger"> = {
  new:       "warn",
  progress:  "neutral",
  ordered:   "neutral",
  paid:      "ok",
  done:      "ok",
  cancelled: "danger",
};

const SITE_BASE = import.meta.env.VITE_SITE_URL ?? "https://istokmebel.by";

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: row, isLoading, error } = useQuery({
    queryKey: ["leads", id],
    queryFn: () => getLead(id!),
    enabled: !!id,
  });

  const { data: productRows = [] } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  const productOptions = useMemo<SelectFieldOption[]>(
    () =>
      productRows.map((p) => ({
        value: String(p.raw["id"]),
        label: String(p.raw["name"]),
        meta: productPrice(p),
      })),
    [productRows]
  );

  const r = row?.raw;

  // ── Form state ──────────────────────────────────────────────────
  const [name,        setName]        = useState("");
  const [phone,       setPhone]       = useState("");
  const [email,       setEmail]       = useState("");
  const [message,     setMessage]     = useState("");
  const [source,      setSource]      = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [status,      setStatus]      = useState("new");
  const [cart,        setCart]        = useState<CartItemForm[]>([]);
  const [totalManual, setTotalManual] = useState("");
  const [overrideTotal, setOverrideTotal] = useState(false);
  const [notes,       setNotes]       = useState("");

  useEffect(() => {
    if (!r || productRows.length === 0) return;
    setName(String(r["name"] ?? ""));
    setPhone(String(r["phone"] ?? ""));
    setEmail(String(r["email"] ?? ""));
    setMessage(String(r["message"] ?? ""));
    setSource(String(r["source"] ?? ""));
    setProductSlug(String(r["productSlug"] ?? ""));
    setStatus(String(r["status"] ?? "new"));
    setCart(cartToForm(r["cart"], productRows));
    const storedTotal = r["totalByn"];
    if (storedTotal != null && storedTotal !== "") {
      setTotalManual(String(storedTotal));
      setOverrideTotal(true);
    }
    setNotes(String(r["notes"] ?? ""));
  }, [r, productRows]);

  // ── Auto-calculated total ───────────────────────────────────────
  const autoTotal = useMemo(() => {
    return cartFromForm(cart, productRows).reduce(
      (sum, item) => sum + item.qty * item.priceByn,
      0
    );
  }, [cart, productRows]);

  const displayTotal = overrideTotal ? Number(totalManual) || 0 : autoTotal;

  // ── Mutations ───────────────────────────────────────────────────
  type Lead = { status: "new" | "progress" | "ordered" | "paid" | "done" | "cancelled" };

  const saveMutation = useMutation({
    mutationFn: () =>
      updateLead(String(r!["id"]), {
        name:        name.trim(),
        phone:       phone.trim(),
        email:       email.trim() || undefined,
        message:     message.trim() || undefined,
        source:      source.trim() || undefined,
        productSlug: productSlug.trim() || undefined,
        status:      status as Lead["status"],
        cart:        cartFromForm(cart, productRows),
        totalByn:    overrideTotal ? (Number(totalManual) || null) : (autoTotal || null),
        notes:       notes.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["leads", id] });
      toast.success("Сохранено");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Не удалось сохранить: ${msg}`);
    },
  });

  const orderUrl = `${SITE_BASE}/order/${id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(orderUrl);
    toast.success("Ссылка скопирована");
  };

  if (isLoading) return <Spinner size="lg" />;
  if (error || !row || !r) {
    return (
      <Callout variant="danger" label="Не удалось загрузить заявку">
        {String(error ?? "Запись не найдена")}
      </Callout>
    );
  }

  const saving = saveMutation.isPending;

  return (
    <div className={styles.page}>

      {/* ── Actions ───────────────────────────────────────────── */}
      <div className={styles.topActions}>
        <Badge variant={STATUS_VARIANT[status] ?? "neutral"}>
          {STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status}
        </Badge>
        <div className={styles.topBtns}>
          <button type="button" className={styles.iconBtn} title="Скопировать ссылку оплаты" onClick={handleCopyLink}>
            <HiLink size={14} />
          </button>
          <button type="button" className={styles.iconBtn} title="Скопировать ссылку" onClick={() => { navigator.clipboard.writeText(orderUrl); toast.success("Скопировано"); }}>
            <HiCopy size={14} />
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate("/leads")} disabled={saving}>
            Отмена
          </Button>
          <Button variant="primary" size="sm" onClick={() => saveMutation.mutate()} disabled={saving || !name.trim() || !phone.trim()}>
            {saving ? "…" : "Сохранить"}
          </Button>
        </div>
      </div>

      {/* ── Status ────────────────────────────────────────────── */}
      <FormCard title="Статус заявки">
        <FormField label="Статус">
          <Select value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        </FormField>
        <FormField label="Ссылка для клиента" hint="страница подтверждения заказа">
          <div className={styles.linkRow}>
            <span className={styles.linkText}>{orderUrl}</span>
            <button type="button" className={styles.iconBtn} onClick={handleCopyLink} title="Скопировать">
              <HiLink size={13} />
            </button>
          </div>
        </FormField>
      </FormCard>

      {/* ── Contact ───────────────────────────────────────────── */}
      <FormCard title="Контакт">
        <FormField label="Имя">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField label="Телефон">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" />
        </FormField>
        <FormField label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
        </FormField>
      </FormCard>

      {/* ── Cart ──────────────────────────────────────────────── */}
      <FormCard title="Состав заказа">
        <Repeater<CartItemForm>
          value={cart}
          onChange={setCart}
          newItem={() => ({ productId: "", qty: "1", priceByn: "" })}
          addLabel="+ Позиция"
          emptyLabel="Корзина пуста"
          renderItem={(item, onChange) => {
            const selectedProduct = productRows.find(
              (p) => String(p.raw["id"]) === item.productId
            );
            return (
              <>
                <ComboboxField
                  label="Товар"
                  value={item.productId}
                  onChange={(pid) => {
                    const p = productRows.find((pr) => String(pr.raw["id"]) === pid);
                    onChange({
                      ...item,
                      productId: pid,
                      priceByn: p?.raw["priceByn"] ? String(p.raw["priceByn"]) : item.priceByn,
                    });
                  }}
                  options={productOptions}
                  placeholder="Поиск…"
                  clearLabel="— не выбрано —"
                />
                {selectedProduct && (
                  <FieldRow>
                    <FormField label="Кол-во">
                      <Input
                        type="number"
                        value={item.qty}
                        onChange={(e) => onChange({ ...item, qty: e.target.value })}
                        placeholder="1"
                      />
                    </FormField>
                    <FormField label="Цена, BYN">
                      <Input
                        type="number"
                        value={item.priceByn}
                        onChange={(e) => onChange({ ...item, priceByn: e.target.value })}
                        placeholder="0"
                      />
                    </FormField>
                  </FieldRow>
                )}
              </>
            );
          }}
        />

        {cart.length > 0 && (
          <div className={styles.totalRow}>
            <div className={styles.totalCalc}>
              Итого: <strong>{autoTotal.toLocaleString("ru-RU")} BYN</strong>
            </div>
            <FormField label="Сумма вручную">
              <Switch checked={overrideTotal} onChange={setOverrideTotal} />
            </FormField>
            {overrideTotal && (
              <Input
                type="number"
                value={totalManual}
                onChange={(e) => setTotalManual(e.target.value)}
                placeholder="Сумма BYN"
                style={{ width: 140 }}
              />
            )}
          </div>
        )}

        {displayTotal > 0 && (
          <div className={styles.totalFinal}>
            К оплате: <strong>{displayTotal.toLocaleString("ru-RU")} BYN</strong>
          </div>
        )}
      </FormCard>

      {/* ── Additional ────────────────────────────────────────── */}
      <FormCard title="Дополнительно">
        <FormField label="Товар (slug)" hint="устаревшее, используйте корзину">
          <Input value={productSlug} onChange={(e) => setProductSlug(e.target.value)} />
        </FormField>
        <FormField label="Источник">
          <Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="website, phone, email…" />
        </FormField>
        <FormField label="Сообщение клиента">
          <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} />
        </FormField>
      </FormCard>

      {/* ── Notes ─────────────────────────────────────────────── */}
      <FormCard title="Внутренние заметки">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Только для внутреннего использования, клиенту не видно"
        />
      </FormCard>

    </div>
  );
}
