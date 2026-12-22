/**
 * useRecentPages — track recently visited nav pages in sessionStorage.
 * Dedupes by path, max 5, scoped to known nav items only.
 *
 * Reads NAV_GROUPS from AppSidebarContext (provided by <AppSidebar navGroups={…}>).
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useAppSidebarContext } from '../AppSidebarContext.ts';
import type { NavItemConfig, NavGroupConfig } from '../types.ts';

export interface RecentEntry {
  to: string;
  label: string;
  parent: string;
}

const RECENTS_KEY = 'ds:nav:recents';
const MAX_RECENTS = 5;

function pathToEntry(pathname: string, groups: NavGroupConfig[]): RecentEntry | null {
  for (const group of groups) {
    for (const item of group.items) {
      if (item.to === pathname && !isHomeOrSelf(item, group.heading)) {
        return { to: item.to, label: item.label, parent: group.heading };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.to === pathname) {
            return { to: child.to, label: child.label, parent: group.heading };
          }
        }
      }
    }
  }
  return null;
}

function isHomeOrSelf(item: NavItemConfig, groupHeading: string): boolean {
  return item.to === '/' || groupHeading === 'Home';
}

function loadInitial(): RecentEntry[] {
  if (typeof sessionStorage === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(RECENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENTS) : [];
  } catch {
    return [];
  }
}

export function useRecentPages(): RecentEntry[] {
  const location = useLocation();
  const { navGroups } = useAppSidebarContext();
  const [recents, setRecents] = useState<RecentEntry[]>(loadInitial);

  useEffect(() => {
    const entry = pathToEntry(location.pathname, navGroups);
    if (!entry) return;
    setRecents((prev) => {
      const filtered = prev.filter((r) => r.to !== entry.to);
      const next = [entry, ...filtered].slice(0, MAX_RECENTS);
      try {
        sessionStorage.setItem(RECENTS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [location.pathname, navGroups]);

  return recents;
}
