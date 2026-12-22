import type { ReactNode } from 'react';

export interface NavItemConfig {
  to: string;
  label: string;
  end?: boolean;
  icon: ReactNode;
  count?: string;
  /** Accent color для icon tile. CSS color — hex / oklch / token. */
  color?: string;
  /** Nested nav items — рендерятся как in-place accordion (ADR-055 Phase C). */
  children?: NavItemConfig[];
  /** Затушить item (placeholder/WIP). Клик/навигация остаются. */
  dim?: boolean;
}

export interface NavGroupConfig {
  heading: string;
  items: NavItemConfig[];
  /** Default color для всех items в group — overridden by item.color. */
  color?: string;
  /** Затушить всю группу (heading + все items). WIP секции. */
  dim?: boolean;
}
