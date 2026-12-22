/**
 * useSidebar — single source of truth для состояния sidebar'a.
 * Port из uamcp control-plane (ADR-055).
 *
 * State:
 *   - collapsed: boolean  — persisted в localStorage; toggle через ⌘B/Ctrl+B или .toggle()
 *   - peek:      boolean  — ephemeral (hover-only); осмысленно только при collapsed=true
 *   - mobileOpen: boolean — drawer на <1024px; auto-close на route change
 *
 * Side effects:
 *   - <html data-sidebar="collapsed|expanded"> → CSS token --sidebar-rail
 *     переключается в brand-tokens/_layout.scss.
 *
 * Dependencies: react-router useLocation (для авто-close drawer на route change).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

const COLLAPSE_KEY = 'ds:sidebar:collapsed';

export interface SidebarApi {
  collapsed: boolean;
  peek: boolean;
  mobileOpen: boolean;
  toggle: () => void;
  openPeek: () => void;
  closePeek: () => void;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
}

export interface UseSidebarOptions {
  /** Storage key override. Default: 'ds:sidebar:collapsed'. */
  storageKey?: string;
  /** Default collapsed state (first visit). Default: false. */
  defaultCollapsed?: boolean;
}

export function useSidebar(options: UseSidebarOptions = {}): SidebarApi {
  const { storageKey = COLLAPSE_KEY, defaultCollapsed = false } = options;
  const location = useLocation();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof localStorage === 'undefined') return defaultCollapsed;
    const v = localStorage.getItem(storageKey);
    if (v === null) return defaultCollapsed;
    return v === '1';
  });

  const [peek, setPeek] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const peekTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist collapsed + sync <html data-sidebar>
  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(storageKey, collapsed ? '1' : '0');
    }
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-sidebar', collapsed ? 'collapsed' : 'expanded');
    }
  }, [collapsed, storageKey]);

  // ⌘B / Ctrl+B toggle
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'b' || e.key === 'B')) {
        const t = e.target as HTMLElement | null;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
        e.preventDefault();
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Peek — symmetric open/close delay
  const openPeek = useCallback(() => {
    if (peekTimerRef.current) {
      clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    peekTimerRef.current = setTimeout(() => {
      setPeek(true);
      peekTimerRef.current = null;
    }, 80);
  }, []);

  const closePeek = useCallback(() => {
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    peekTimerRef.current = setTimeout(() => {
      setPeek(false);
      peekTimerRef.current = null;
    }, 160);
  }, []);

  const toggle = useCallback(() => setCollapsed((c) => !c), []);
  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const toggleMobile = useCallback(() => setMobileOpen((v) => !v), []);

  return {
    collapsed,
    peek,
    mobileOpen,
    toggle,
    openPeek,
    closePeek,
    openMobile,
    closeMobile,
    toggleMobile,
  };
}
