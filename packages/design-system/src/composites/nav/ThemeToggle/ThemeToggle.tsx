import { useTheme, type Theme } from '../../../hooks/theme.ts';
import { Dropdown, DropdownHeading, DropdownItem, DropdownSeparator } from '../../feedback/Dropdown/Dropdown.tsx';
import styles from './ThemeToggle.module.scss';

function IconSun() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconMonitor() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" strokeLinecap="round" />
    </svg>
  );
}

const OPTIONS: Array<{ value: Theme; label: string; icon: React.ReactNode }> = [
  { value: 'light',  label: 'Light',  icon: <IconSun /> },
  { value: 'dark',   label: 'Dark',   icon: <IconMoon /> },
  { value: 'system', label: 'System', icon: <IconMonitor /> },
];

export function ThemeToggle() {
  const { theme, effectiveTheme, setTheme } = useTheme();

  const trigger = (
    <button
      type="button"
      className={styles.btn}
      data-effective={effectiveTheme}
      data-nohover
      aria-label={`Switch theme (current: ${theme}${theme === 'system' ? ` → ${effectiveTheme}` : ''})`}
      title={`Theme: ${theme}${theme === 'system' ? ` (following ${effectiveTheme})` : ''}`}
    >
      <span className={`${styles.icon} ${styles.iconMoon}`}>
        <IconMoon />
      </span>
      <span className={`${styles.icon} ${styles.iconSun}`}>
        <IconSun />
      </span>
      {theme === 'system' && <span className={styles.sysDot} aria-hidden="true" />}
    </button>
  );

  return (
    <span className={styles.wrap}>
      <Dropdown trigger={trigger} align="end">
        <DropdownHeading>Appearance</DropdownHeading>
        {OPTIONS.map((opt) => (
          <DropdownItem
            key={opt.value}
            icon={opt.icon}
            onClick={() => setTheme(opt.value)}
          >
            <span style={{ display: 'inline-flex', width: '100%', alignItems: 'center', gap: 8 }}>
              <span>{opt.label}</span>
              {theme === opt.value && (
                <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: 14 }}>✓</span>
              )}
            </span>
          </DropdownItem>
        ))}
        <DropdownSeparator />
        <DropdownItem disabled>
          <span style={{ fontSize: 11, color: 'var(--ink-faint)', fontFamily: 'var(--font-mono)' }}>
            active: {effectiveTheme}
          </span>
        </DropdownItem>
      </Dropdown>
    </span>
  );
}
