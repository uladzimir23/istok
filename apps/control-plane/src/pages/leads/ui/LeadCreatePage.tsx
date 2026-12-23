import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  ComboboxField,
  FieldRow,
  FormCard,
  FormField,
  Input,
  Repeater,
  Select,
  Switch,
  Textarea,
  toast,
} from "@istok/design-system";
import type { SelectFieldOption } from "@istok/design-system";
import { createLead } from "@/shared/lib/readers/leads";
import { getProducts } from "@/shared/lib/readers/products";
import {
  type CartItemForm,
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

export function LeadCreatePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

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

  const autoTotal = useMemo(() => {
    return cartFromForm(cart, productRows).reduce(
      (sum, item) => sum + item.qty * item.priceByn,
      0
    );
  }, [cart, productRows]);

  const displayTotal = overrideTotal ? Number(totalManual) || 0 : autoTotal;

  type Lead = { status: "new" | "progress" | "ordered" | "paid" | "done" | "cancelled" };

  const createMutation = useMutation({
    mutationFn: () =>
      createLead({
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
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Заявка создана");
      navigate(`/leads/${id}`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Не удалось создать заявку: ${msg}`);
    },
  });

  const saving = createMutation.isPending;

  return (
    <div className={styles.page}>

      {/* ── Actions ───────────────────────────────────────────── */}
      <div className={styles.topActions}>
        <span />
        <div className={styles.topBtns}>
          <Button variant="ghost" size="sm" onClick={() => navigate("/leads")} disabled={saving}>
            Отмена
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => createMutation.mutate()}
            disabled={saving || !name.trim() || !phone.trim()}
          >
            {saving ? "…" : "Создать"}
          </Button>
        </div>
      </div>

      {/* ── Status ────────────────────────────────────────────── */}
      <FormCard title="Статус заявки">
        <FormField label="Статус">
          <Select value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        </FormField>
      </FormCard>

      {/* ── Contact ───────────────────────────────────────────── */}
      <FormCard title="Контакт">
        <FormField label="Имя">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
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
