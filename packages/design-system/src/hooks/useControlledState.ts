/**
 * useControlledState — единый паттерн для controlled/uncontrolled компонентов.
 *
 * Стандартная проблема: Switch, Checkbox, Combobox etc. могут работать
 * либо как controlled (`<Switch checked={x} onChange={setX} />`), либо
 * как uncontrolled (`<Switch defaultChecked />`). Раньше — inline
 * if/else в каждом. Теперь:
 *
 * ```tsx
 * const [value, setValue] = useControlledState(props.checked, props.defaultChecked ?? false, props.onChange);
 * ```
 *
 * `controlled === undefined` → uncontrolled (internal state).
 * `controlled !== undefined` → controlled (external state), internal ignored,
 * onChange всё ещё дёргается.
 */

import { useCallback, useState } from 'react';

export function useControlledState<T>(
  controlled: T | undefined,
  fallback: T,
  onChange?: (value: T) => void,
): [T, (value: T) => void] {
  const [internal, setInternal] = useState<T>(fallback);
  const isControlled = controlled !== undefined;
  const value = isControlled ? (controlled as T) : internal;

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [value, setValue];
}
