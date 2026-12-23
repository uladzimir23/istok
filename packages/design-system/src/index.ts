// @istok/design-system — barrel export.
// Двухуровневая иерархия: primitives → composites → advanced. Плюс hooks + motion + theme.
//
// Styles (SCSS) — импорт через `@istok/design-system/styles` (bundle)
// или `/tokens` (только CSS custom properties) / `/reset` (browser reset).

// ─── Primitives (атомарные) ─────────────────────────────────────────
export { Button, ButtonSplit } from './primitives/Button/Button.tsx';
export { Input, Textarea } from './primitives/Input/Input.tsx';
export { Table, BulkToolbar } from './primitives/Table/Table.tsx';
export type { SortDir } from './primitives/Table/Table.tsx';
export { Badge } from './primitives/Badge/Badge.tsx';
export { Chip } from './primitives/Chip/Chip.tsx';
export type { ChipProps } from './primitives/Chip/Chip.tsx';
export { Eyebrow } from './primitives/Eyebrow/Eyebrow.tsx';
export { Switch } from './primitives/Switch/Switch.tsx';
export { Select } from './primitives/Select/Select.tsx';
export type { SelectOption, SelectProps } from './primitives/Select/Select.tsx';
export { TagInput } from './primitives/TagInput/TagInput.tsx';
export type { TagInputProps } from './primitives/TagInput/TagInput.tsx';
export { Checkbox } from './primitives/Checkbox/Checkbox.tsx';
export { Radio } from './primitives/Radio/Radio.tsx';
export { Spinner } from './primitives/Spinner/Spinner.tsx';
export { Skeleton } from './primitives/Skeleton/Skeleton.tsx';
export { Avatar, AvatarStack } from './primitives/Avatar/Avatar.tsx';
export { Divider } from './primitives/Divider/Divider.tsx';
export { Kbd } from './primitives/Kbd/Kbd.tsx';
export { Copyable } from './primitives/Copyable/Copyable.tsx';
export { UserPill } from './primitives/UserPill/UserPill.tsx';
export { Segmented } from './primitives/Segmented/Segmented.tsx';
export { Slider } from './primitives/Slider/Slider.tsx';
export { Progress } from './primitives/Progress/Progress.tsx';
export { Logo } from './primitives/Logo/Logo.tsx';
export { Sparkline } from './primitives/Sparkline/Sparkline.tsx';
export { DeltaBadge, type DeltaTone, type DeltaSize, type DeltaBadgeProps } from './primitives/DeltaBadge/DeltaBadge.tsx';
export { NetworkListItem, type NetworkListItemProps } from './primitives/NetworkListItem/NetworkListItem.tsx';
export { StatusChip, type StatusChipProps } from './primitives/StatusChip/StatusChip.tsx';

// ─── Composites ──────────────────────────────────────────────────────
// data/ — представление данных
export { Card } from './composites/data/Card/Card.tsx';
export { CodeBlock } from './composites/data/CodeBlock/CodeBlock.tsx';
export { KpiCard, type KpiCardProps } from './composites/data/KpiCard/KpiCard.tsx';
export { DashCard, type DashCardProps, type DashCardSplit } from './composites/data/DashCard/DashCard.tsx';
export { TrendChip } from './primitives/TrendChip/TrendChip.tsx';
export { InsightCard, type InsightCardProps } from './composites/data/InsightCard/InsightCard.tsx';
export { TrendIndicator, type TrendIndicatorProps } from './composites/data/TrendIndicator/TrendIndicator.tsx';

// feedback/ — модальные, notification, hover-hint
export { Callout } from './composites/feedback/Callout/Callout.tsx';
export { Dialog } from './composites/feedback/Dialog/Dialog.tsx';
export { ConfirmDialog, confirm } from './composites/feedback/ConfirmDialog/ConfirmDialog.tsx';
export type { ConfirmDialogProps, ConfirmVariant } from './composites/feedback/ConfirmDialog/ConfirmDialog.tsx';
export { Tooltip } from './composites/feedback/Tooltip/Tooltip.tsx';
export { toast, ToastProvider } from './composites/feedback/Toast/Toast.tsx';
export { Popover } from './composites/feedback/Popover/Popover.tsx';
export { Dropdown, DropdownItem, DropdownSeparator, DropdownHeading } from './composites/feedback/Dropdown/Dropdown.tsx';
export type { DropdownProps, DropdownItemProps } from './composites/feedback/Dropdown/Dropdown.tsx';
export { SelectField, ComboboxField } from './composites/feedback/Dropdown/SelectField.tsx';
export type { SelectFieldProps, SelectFieldOption, ComboboxFieldProps } from './composites/feedback/Dropdown/SelectField.tsx';
export { Sheet } from './composites/feedback/Sheet/Sheet.tsx';
export { Empty } from './composites/feedback/Empty/Empty.tsx';

// form/ — form-specific composites
export { PasswordInput } from './composites/form/PasswordInput/PasswordInput.tsx';
export { Repeater } from './composites/form/Repeater/Repeater.tsx';
export type { RepeaterProps } from './composites/form/Repeater/Repeater.tsx';
export { FieldRow } from './composites/form/FieldRow/FieldRow.tsx';
export type { FieldRowProps } from './composites/form/FieldRow/FieldRow.tsx';
export { MediaItemInput } from './composites/form/MediaItemInput/MediaItemInput.tsx';
export type { MediaItemInputProps, MediaItemValue } from './composites/form/MediaItemInput/MediaItemInput.tsx';

// nav/ — navigation, wayfinding
export { PageHeader, type PageHeaderProps } from './composites/nav/PageHeader/PageHeader.tsx';
export { PageHeading, type PageHeadingProps } from './composites/nav/PageHeading/PageHeading.tsx';
export { AddCard, type AddCardProps } from './composites/data/AddCard/AddCard.tsx';
export { FormCard, FormField, FormNote } from './composites/form/FormCard/FormCard.tsx';
export type { FormCardProps, FormFieldProps, FormNoteProps } from './composites/form/FormCard/FormCard.tsx';
export {
  SettingsSection,
  SettingsCard,
  SettingsCardSectionHead,
  SettingsRow,
  SettingsReadonly,
  SettingsActions,
} from './composites/data/SettingsCard/SettingsCard.tsx';
export type {
  SettingsSectionProps,
  SettingsCardProps,
  SettingsRowProps,
  SettingsActionsProps,
} from './composites/data/SettingsCard/SettingsCard.tsx';
export { SideNavShell } from './layout/SideNavShell/SideNavShell.tsx';
export { Tabs } from './composites/nav/Tabs/Tabs.tsx';
export { ThemeToggle } from './composites/nav/ThemeToggle/ThemeToggle.tsx';
export { Breadcrumb } from './composites/nav/Breadcrumb/Breadcrumb.tsx';
export { Stepper } from './composites/nav/Stepper/Stepper.tsx';
export { Pagination } from './composites/nav/Pagination/Pagination.tsx';

// ─── Advanced widgets ────────────────────────────────────────────────
export { Otp } from './advanced/Otp/Otp.tsx';
export { PasswordStrength, strengthOf } from './advanced/PasswordStrength/PasswordStrength.tsx';
export { Timeline } from './advanced/Timeline/Timeline.tsx';
export { DropZone } from './advanced/DropZone/DropZone.tsx';
export { DatePicker, TimePicker, DateTimePickerField } from './advanced/DateTimePicker/index.ts';
export type { DatePickerProps, TimePickerProps, DateTimePickerFieldProps } from './advanced/DateTimePicker/index.ts';
export { DataTable } from './advanced/DataTable';
export type { Column as DataTableColumn, BulkAction as DataTableBulkAction, DataTableProps } from './advanced/DataTable';
export { LineChart, BarChart, DonutChart, StackedBarChart, GaugeChart } from './advanced/Charts';
export type {
  LinePoint,
  LineChartProps,
  BarPoint,
  BarChartProps,
  DonutSegment,
  DonutChartProps,
  StackedBarPoint,
  StackedBarSeries,
  StackedBarChartProps,
  GaugeChartProps,
} from './advanced/Charts';

// ─── Hooks + motion + theme ──────────────────────────────────────────
export { useSlidingThumb } from './hooks/useSlidingThumb.ts';
export { useTicker } from './hooks/useTicker.ts';
export { useTheme, initTheme } from './hooks/theme.ts';
export type { Theme, EffectiveTheme } from './hooks/theme.ts';
export { motion, DURATIONS, EASINGS } from './hooks/motion.ts';
export { useMediaQuery } from './hooks/useMediaQuery.ts';
export {
  BREAKPOINTS,
  useBreakpoint,
  useIsMobile,
  useIsTablet,
  useIsDesktop,
  useIsTouch,
} from './hooks/useBreakpoint.ts';
export type { BreakpointName } from './hooks/useBreakpoint.ts';
export { useLenis, useLenisControl } from './hooks/useLenis.ts';
export type { UseLenisResult } from './hooks/useLenis.ts';
export { useDisclosure } from './hooks/useDisclosure.ts';
export type { UseDisclosureResult } from './hooks/useDisclosure.ts';
export { useOutsideClick } from './hooks/useOutsideClick.ts';
export { useEscapeKey } from './hooks/useEscapeKey.ts';
export { useScrollLock } from './hooks/useScrollLock.ts';
export { useFocusRestore } from './hooks/useFocusRestore.ts';
export { useControlledState } from './hooks/useControlledState.ts';
export { useLatestRef } from './hooks/useLatestRef.ts';
export { useSidebar } from './hooks/useSidebar.ts';
export type { SidebarApi, UseSidebarOptions } from './hooks/useSidebar.ts';
export { useListbox } from './hooks/useListbox.ts';
export type { ListboxOption, ListboxMode, UseListboxOptions, UseListboxResult } from './hooks/useListbox.ts';
export { usePortalPosition } from './hooks/usePortalPosition.ts';
export type { UsePortalPositionOptions } from './hooks/usePortalPosition.ts';

// ─── Shared types ────────────────────────────────────────────────────
export type {
  Size,
  SizeXL,
  Tone,
  Density,
  Variant,
  Status,
  Align,
  Side,
  Orientation,
} from './types/index.ts';

// ─── Utils (framework-agnostic, для vanilla + Astro consumer'ов) ────
export {
  initLenis,
  installAnchorHijack,
  installFocusScrollFix,
  measureScrollbarWidth,
} from './utils/lenis.ts';
export type { LenisOptions, LenisEasing } from './utils/lenis.ts';

// ─── Layout primitives (структурные) ────────────────────────────────
// Stack (v/h flex), Cluster (horizontal wrap), Grid (auto-fill),
// Split (2-col + collapse), Container (max-width), Section (page section
// с заголовком/actions), Sidebar (content-level side + main).
// НЕ для admin nav shell — для этого AppShell composite.
export { Stack } from './layout/Stack/Stack.tsx';
export { Cluster } from './layout/Cluster/Cluster.tsx';
export { Grid } from './layout/Grid/Grid.tsx';
export { Split } from './layout/Split/Split.tsx';
export { Container } from './layout/Container/Container.tsx';
export { Section } from './layout/Section/Section.tsx';
export { Sidebar as SidebarLayout } from './layout/Sidebar/Sidebar.tsx';

// ─── Icons ───────────────────────────────────────────────────────────
export * from './icons/index.ts';

// ─── Fonts (single source of truth для всех apps) ───────────────────
// Раньше URL был скопирован в apps/control-plane/index.html + landing/Layout.astro
// + prototypes/*. Теперь — только тут. Consumer'ы:
//   • SCSS: @use '@istok/design-system/fonts';
//   • HTML: <link rel="stylesheet" href={FONTS_URL}>
//
// Изменять URL — только тут. Комбинированный запрос грузит все 8 семейств
// (Fraunces, Inter, JetBrains Mono, Instrument Serif, Geist, Geist Mono,
// EB Garamond, IBM Plex Sans, IBM Plex Mono) для трёх data-font вариантов.
export const FONTS_URL =
  'https://fonts.googleapis.com/css2?' +
  'family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..600,0..100,0..1;1,9..144,300..600,0..100,0..1' +
  '&family=Inter:wght@300..600' +
  '&family=JetBrains+Mono:wght@400;500' +
  '&family=Instrument+Serif:ital@0;1' +
  '&family=Geist:wght@300..600' +
  '&family=Geist+Mono:wght@400;500' +
  '&family=EB+Garamond:ital,wght@0,400..600;1,400..500' +
  '&family=IBM+Plex+Sans:wght@400;500;600' +
  '&family=IBM+Plex+Mono:wght@400;500' +
  '&display=swap';

/** Preconnect hosts (для tags в <head>). */
export const FONTS_PRECONNECT = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
] as const;

export const DESIGN_SYSTEM_VERSION = '0.1.0';

// ─── Legacy-name compatibility aliases (port-era) ─────────────────
export * from './compat.ts';

// ─── Widgets (app-level patterns) ─────────────────────────────────
export * from './widgets/app-sidebar/index.ts';

// ─── UI Sound engine (Web Audio synthesized) ──────────────────────
export * from './sound/index.ts';
