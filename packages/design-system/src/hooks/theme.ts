/**
 * theme.ts — light/dark/system переключение.
 *
 * Стратегия:
 *   - `theme` — предпочтение юзера ('light' | 'dark' | 'system'), в localStorage
 *   - `effectiveTheme` — что реально применяется к <html data-theme=...>
 *   - Если preference = 'system' → слушаем `prefers-color-scheme` и следуем ОС
 *
 * Хук `useTheme()` — реактивно возвращает { theme, effectiveTheme, setTheme }.
 * `initTheme()` — вызывается 1 раз до рендера, чтобы избежать FOUC.
 */
import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type EffectiveTheme = 'light' | 'dark';

const STORAGE_KEY = 'uamcp:theme';
const HTML_ATTR = 'data-theme';

function readStored(): Theme {
  if (typeof localStorage === 'undefined') return 'light';
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'light';
}

function systemPrefers(): EffectiveTheme {
  if (typeof matchMedia === 'undefined') return 'light';
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveEffective(theme: Theme): EffectiveTheme {
  return theme === 'system' ? systemPrefers() : theme;
}

function apply(effective: EffectiveTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute(HTML_ATTR, effective);
}

/** Инициализация до React-рендера — избегает FOUC. Вызвать в main.tsx. */
export function initTheme() {
  const stored = readStored();
  apply(resolveEffective(stored));
}

/**
 * Хук с реактивным theme + effectiveTheme.
 * effectiveTheme обновляется автоматически если preference=system и ОС переключилась.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => readStored());
  const [effective, setEffective] = useState<EffectiveTheme>(() => resolveEffective(readStored()));

  useEffect(() => {
    apply(effective);
  }, [effective]);

  // Live-watch системы если preference=system
  useEffect(() => {
    if (theme !== 'system' || typeof matchMedia === 'undefined') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setEffective(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, next);
    setThemeState(next);
    setEffective(resolveEffective(next));
  }, []);

  return { theme, effectiveTheme: effective, setTheme };
}
