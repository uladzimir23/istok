import { createContext, useContext } from 'react';
import type { NavGroupConfig } from './types.ts';

export interface AppSidebarContextValue {
  navGroups: NavGroupConfig[];
}

export const AppSidebarContext = createContext<AppSidebarContextValue | null>(null);

export function useAppSidebarContext(): AppSidebarContextValue {
  const ctx = useContext(AppSidebarContext);
  if (!ctx) {
    throw new Error('AppSidebar subcomponents must be used within <AppSidebar />');
  }
  return ctx;
}
