/**
 * Icon library — 60 иконок в стиле brand-lab canonical.
 *
 * Категории:
 *   Actions:    Plus, X, Check, Trash, Edit, Save, Copy, Download, Upload, Search,
 *               Filter, Refresh, Rotate, Share, ExternalLink, MoreH, MoreV, Play, Pause
 *   Navigation: ChevronDown/Up/Left/Right, ArrowRight/Left/Up/Down, Home, Menu
 *   Objects:    Bell, Mail, Lock, Unlock, Gear, User, Users, Briefcase, Folder,
 *               Layers, Grid, Kanban, Image, Video, Code, Plug, Target, Tag,
 *               Bookmark, Star, Heart, Eye, EyeOff, Calendar, Clock, Link, File
 *   States:     Spin, Check, Warning, Info, Alert
 *
 * Стиль: 24×24 viewBox, currentColor stroke, strokeWidth 1.7, outline (не solid).
 */
import { Icon, type IconProps } from './Icon.tsx';

type Props = Omit<IconProps, 'children'>;

// ── Actions ────────────────────────────────────────────────────────

export const IconPlus = (p: Props) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const IconX = (p: Props) => (
  <Icon {...p}>
    <path d="M18 6L6 18M6 6l12 12" />
  </Icon>
);

export const IconCheck = ({ anim = 'draw', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M20 6L9 17l-5-5" />
  </Icon>
);

export const IconTrash = ({ anim = 'lid', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6" />
  </Icon>
);

export const IconEdit = (p: Props) => (
  <Icon {...p}>
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </Icon>
);

export const IconSave = (p: Props) => (
  <Icon {...p}>
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <path d="M17 21v-8H7v8M7 3v5h8" />
  </Icon>
);

export const IconCopy = ({ anim = 'wobble', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </Icon>
);

export const IconDownload = ({ anim = 'bounce-down', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </Icon>
);

export const IconUpload = ({ anim = 'bounce-up', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </Icon>
);

export const IconExport = IconDownload;

export const IconSearch = (p: Props) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </Icon>
);

export const IconFilter = (p: Props) => (
  <Icon {...p}>
    <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
  </Icon>
);

export const IconRefresh = ({ anim = 'spin', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
  </Icon>
);

export const IconRotate = ({ anim = 'spin', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M21 12a9 9 0 11-9-9c2.52 0 4.85.94 6.6 2.5" />
    <path d="M21 3v6h-6" />
  </Icon>
);

export const IconShare = (p: Props) => (
  <Icon {...p}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
  </Icon>
);

export const IconExternalLink = ({ anim = 'open', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
    <path d="M15 3h6v6M10 14L21 3" />
  </Icon>
);

export const IconMoreH = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </Icon>
);

export const IconMoreV = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </Icon>
);

export const IconPlay = ({ anim = 'pulse', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <polygon points="5 3 19 12 5 21 5 3" />
  </Icon>
);

export const IconPause = (p: Props) => (
  <Icon {...p}>
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </Icon>
);

// ── Navigation ─────────────────────────────────────────────────────

export const IconChevronDown = ({ anim = 'slide-down', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

export const IconChevronUp = (p: Props) => (
  <Icon {...p}>
    <path d="M18 15l-6-6-6 6" />
  </Icon>
);

export const IconChevronLeft = (p: Props) => (
  <Icon {...p}>
    <path d="M15 18l-6-6 6-6" />
  </Icon>
);

export const IconChevronRight = ({ anim = 'slide-right', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M9 18l6-6-6-6" />
  </Icon>
);

export const IconArrowRight = ({ anim = 'slide-right', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Icon>
);

export const IconArrowLeft = (p: Props) => (
  <Icon {...p}>
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </Icon>
);

export const IconArrowUp = ({ anim = 'slide-up', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Icon>
);

export const IconArrowDown = ({ anim = 'slide-down', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M12 5v14M19 12l-7 7-7-7" />
  </Icon>
);

export const IconHome = (p: Props) => (
  <Icon {...p}>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </Icon>
);

export const IconMenu = (p: Props) => (
  <Icon {...p}>
    <path d="M3 12h18M3 6h18M3 18h18" />
  </Icon>
);

// ── Objects ────────────────────────────────────────────────────────

export const IconBell = ({ anim = 'ring', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
  </Icon>
);

export const IconMail = (p: Props) => (
  <Icon {...p}>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </Icon>
);

export const IconLock = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </Icon>
);

export const IconUnlock = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 019.9-1" />
  </Icon>
);

export const IconGear = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </Icon>
);

export const IconUser = (p: Props) => (
  <Icon {...p}>
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Icon>
);

export const IconUsers = (p: Props) => (
  <Icon {...p}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </Icon>
);

export const IconBriefcase = (p: Props) => (
  <Icon {...p}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
  </Icon>
);

export const IconFolder = (p: Props) => (
  <Icon {...p}>
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
  </Icon>
);

export const IconLayers = (p: Props) => (
  <Icon {...p}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </Icon>
);

export const IconGrid = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </Icon>
);

export const IconKanban = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M8 3v18M16 3v18M8 9h8M16 15H8" />
  </Icon>
);

export const IconImage = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </Icon>
);

export const IconVideo = (p: Props) => (
  <Icon {...p}>
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" />
  </Icon>
);

export const IconCode = (p: Props) => (
  <Icon {...p}>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </Icon>
);

export const IconPlug = (p: Props) => (
  <Icon {...p}>
    <path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 01-4 4h-4a4 4 0 01-4-4V8z" />
  </Icon>
);

export const IconTarget = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </Icon>
);

export const IconTag = (p: Props) => (
  <Icon {...p}>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </Icon>
);

export const IconBookmark = (p: Props) => (
  <Icon {...p}>
    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
  </Icon>
);

export const IconStar = ({ anim = 'pulse', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </Icon>
);

export const IconHeart = ({ anim = 'pulse', ...p }: Props) => (
  <Icon anim={anim} {...p}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </Icon>
);

export const IconEye = (p: Props) => (
  <Icon {...p}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

export const IconEyeOff = (p: Props) => (
  <Icon {...p}>
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </Icon>
);

export const IconCalendar = (p: Props) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </Icon>
);

export const IconClock = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Icon>
);

export const IconLink = (p: Props) => (
  <Icon {...p}>
    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
  </Icon>
);

export const IconFile = (p: Props) => (
  <Icon {...p}>
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </Icon>
);

export const IconAudit = (p: Props) => (
  <Icon {...p}>
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
  </Icon>
);

export const IconActivity = (p: Props) => (
  <Icon {...p}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </Icon>
);

// ── States ─────────────────────────────────────────────────────────

export const IconSpin = (p: Props) => (
  <Icon {...p}>
    <path d="M21 12a9 9 0 11-9-9c2.52 0 4.85.94 6.6 2.5" />
    <path d="M21 3v6h-6" />
  </Icon>
);

export const IconWarning = (p: Props) => (
  <Icon {...p}>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" />
  </Icon>
);

export const IconInfo = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </Icon>
);

export const IconAlert = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </Icon>
);
