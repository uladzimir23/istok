# Refactor Plan — A11y, Messages, Architecture

> Составлен по результатам аудита 2026-12-11.
> Статусы: `[ ]` todo · `[~]` in progress · `[x]` done

---

## Фаза A — `shared/lib/messages.ts` (UI-строки)

Вынести все захардкоженные UI-лейблы в единый файл.
Контентные данные (тексты продуктов, FAQ, About) — **не трогать**, они переедут в PocketBase.

- [x] Создать `src/shared/lib/messages.ts` со всеми строками ниже
- [x] Заменить вхождения во всех компонентах

### Строки для messages.ts

| Ключ | Значение | Файлы-источники |
|---|---|---|
| `CTA_REQUEST_QUOTE` | `"Запросить расчёт"` | Footer, MainMenu, Hero x4 |
| `CTA_REQUEST_COST` | `"Запросить стоимость"` | ProductDetail |
| `CTA_REQUEST_DOCS` | `"Запросить документы"` | Certificates |
| `CTA_WRITE_TELEGRAM` | `"Написать в Telegram"` | ProductDetail, CTABand |
| `CTA_CONNECT` | `"Связаться"` | Header |
| `CTA_CATALOG` | `"Каталог"` | Header |
| `CTA_CATALOG_PDF` | `"Каталог PDF"` | PageHeader |
| `CTA_SUBMIT` | `"Отправить заявку"` | LeadForm |
| `CTA_SUBMITTING` | `"Отправляем…"` | LeadForm |
| `FORM_SUCCESS` | `"Спасибо, заявка отправлена."` | LeadForm |
| `FORM_SUCCESS_DESC` | `"Менеджер свяжется с вами в течение рабочего дня."` | LeadForm |
| `FORM_ERROR` | `"Не удалось отправить. Попробуйте ещё раз или напишите в Telegram."` | LeadForm |
| `ARIA_LOGO` | `"Исток-Мебель — главная"` | Logo |
| `ARIA_CATALOG_NAV` | `"Каталог продукции"` | Header |
| `ARIA_MENU_OPEN` | `"Открыть меню"` | MainMenu |
| `ARIA_MENU_CLOSE` | `"Закрыть меню"` | MainMenu |
| `ARIA_LIGHTBOX_OPEN` | `"Открыть на весь экран"` | ProductSlider, CollectionSwitcher |
| `ARIA_PREV` | `"Предыдущее фото"` | ProductSlider, CollectionSwitcher, CardSlider |
| `ARIA_NEXT` | `"Следующее фото"` | ProductSlider, CollectionSwitcher, CardSlider |
| `ARIA_CLOSE` | `"Закрыть"` | ProductSlider, CollectionSwitcher |
| `ARIA_ACCEPT` | `"Принять"` | CookieBanner |
| `ARIA_DECLINE` | `"Отклонить"` | CookieBanner |
| `PLACEHOLDER_PHONE` | `"+375 ..."` | LeadForm |
| `DELIVERY_NOTE` | `"Индивидуальное производство · Срок — по согласованию"` | ProductDetail |

---

## Фаза B — A11y (критические)

### B1 — LeadForm: labels не связаны с inputs

**Файл:** `src/widgets/LeadForm/LeadForm.tsx:74-111`

Текущий паттерн (не работает со screen reader):
```tsx
<label className={styles.field}>
  <span>Имя*</span>
  <input type="text" {...register("name")} />
```

Нужно:
```tsx
<label htmlFor="lead-name" className={styles.field}>
  <span>Имя*</span>
  <input id="lead-name" type="text" {...register("name")} />
```

- [x] Поле «Имя» — `id="lead-name"`
- [x] Поле «Телефон» — `id="lead-phone"`
- [x] Поле «Email» — `id="lead-email"`
- [x] Поле «Сообщение» — `id="lead-message"`

### B2 — Focus trap в MainMenu

**Файл:** `src/widgets/MainMenu/MainMenu.tsx`

При открытом меню Tab-фокус уходит за пределы оверлея.

- [x] Добавить `useEffect` с захватом Tab/Shift+Tab внутри `.overlay`
- [x] При закрытии — вернуть фокус на `.burger`

Паттерн:
```tsx
useEffect(() => {
  if (!open) return;
  const focusable = overlay.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
  const first = focusable[0]; const last = focusable[focusable.length - 1];
  const trap = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
      e.preventDefault(); (e.shiftKey ? last : first).focus();
    }
  };
  document.addEventListener('keydown', trap);
  (first as HTMLElement)?.focus();
  return () => document.removeEventListener('keydown', trap);
}, [open]);
```

### B3 — Lightbox focus management

**Файлы:** `ProductSlider.tsx`, `CollectionSwitcher.tsx`

- [x] При открытии лайтбокса — фокус на кнопку «Закрыть»
- [x] При закрытии — фокус возвращается на кнопку «Открыть» (expandBtn)
- [x] Добавить `useRef` на кнопку Close, `closeRef.current?.focus()` в `useEffect([lightbox])`

### B4 — Семантика HTML

- [x] `Footer.tsx` — заменить `<p><Link>` на `<ul><li><Link>` в колонках ссылок
- [x] `ProductTabs.tsx` — добавить `<thead><tr><th>` в таблицу характеристик
- [x] `ProductCard.tsx` — заменить `<span className={styles.name}>` на `<h3>`

---

## Фаза C — Архитектура / дедупликация

### C1 — SVG-иконки в shared

Одни и те же функции `ChevronLeft`, `ChevronRight`, `ExpandIcon` определены в трёх местах:
- `CardSlider.tsx:9-23`
- `ProductSlider.tsx:10-23`
- `CollectionSwitcher.tsx:60-82`

- [x] Создать `src/shared/ui/icons/ChevronIcon.tsx` (direction prop: left | right)
- [x] Создать `src/shared/ui/icons/ExpandIcon.tsx`
- [x] Заменить локальные определения импортами

### C2 — Хук `useLightbox`

Body scroll lock дублируется:
- `ProductSlider.tsx:78-82`
- `CollectionSwitcher.tsx:204-207`

- [x] Создать `src/shared/lib/useLightbox.ts`
  - принимает `open: boolean`
  - блокирует scroll при `open = true`
  - возвращает ref для close-кнопки (для focus management из B3)

### C3 — `pluralize` в shared

- `CategoryListing.tsx:13-19` (pluralModels)
- `CollectionSwitcher.tsx:509-515` (pluralize)

- [x] Создать `src/shared/lib/i18n.ts` с `pluralize(n: number, forms: [string, string, string]): string`
- [x] Заменить локальные определения

### C4 — `useIntersectionObserver` в shared

- `Reveal.tsx:38-52`
- `CountUp.tsx:33-54`

- [x] Создать `src/shared/lib/useIntersectionObserver.ts`

### C5 — Лишние `"use client"`

Проверить и убрать где нет hooks/browser API:
- [x] `Hero/variants/HeroEditorial.tsx`
- [x] `Hero/variants/HeroMagBanner.tsx`
- [x] `Hero/variants/HeroCinematic.tsx`

---

## Порядок выполнения

1. **A** — messages.ts (затрагивает много файлов, делать первым чтобы не конфликтовать)
2. **B1** — LeadForm labels (критично для a11y, изолированный файл)
3. **B4** — Footer / ProductTabs / ProductCard семантика (быстрые фиксы)
4. **B2 + B3** — Focus trap и lightbox focus (требуют тестирования)
5. **C1** — Shared иконки (рефакторинг без изменения поведения)
6. **C2 + C3 + C4** — Shared хуки и утилиты
7. **C5** — `"use client"` аудит
