/**
 * Hugeicons wrapper + curated re-export.
 *
 * We use `@hugeicons/react` + `@hugeicons/core-free-icons` (6000+ stroke-rounded
 * icons). Чтобы не bloat'ить bundle, тут re-export только используемые UI icons.
 *
 * Для новых icons:
 *   1. Найти имя в `@hugeicons/core-free-icons` (конвенция: {Name}{Num?}Icon)
 *   2. Добавить import ниже + export обёрнутый в makeIcon()
 *
 * Default props matching DS:
 *   - size: 20
 *   - strokeWidth: 1.7
 *   - color: 'currentColor'
 */

import { HugeiconsIcon, type HugeiconsProps } from '@hugeicons/react';
import {
  // Navigation
  Home01Icon,
  DashboardSquare01Icon,
  Settings01Icon,
  Menu01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PanelLeftIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  // Actions
  Add01Icon,
  Edit02Icon,
  Delete01Icon,
  Copy01Icon,
  Download01Icon,
  Upload01Icon,
  Search01Icon,
  FilterIcon,
  RefreshIcon,
  // Status
  CheckmarkCircle02Icon,
  AlertCircleIcon,
  InformationCircleIcon,
  Loading03Icon,
  // Content
  Notification03Icon,
  Mail01Icon,
  Calendar01Icon,
  Clock01Icon,
  UserIcon,
  UserGroupIcon,
  Logout01Icon,
  PaletteIcon,
  Sun02Icon,
  Moon02Icon,
  Notebook01Icon,
  Note02Icon,
  Timer02Icon,
  PlayIcon,
  PauseIcon,
  // Data / Charts
  ChartLineData01Icon,
  AnalyticsUpIcon,
  PieChartIcon,
  Analytics01Icon,
  Target01Icon,
  FlashIcon,
  Activity03Icon,
  // Ads / Business
  DollarCircleIcon,
  CreditCardIcon,
  Megaphone01Icon,
  RocketIcon,
  Image02Icon,
  VideoReplayIcon,
  Briefcase01Icon,
  Building01Icon,
  Shield01Icon,
  // Dev
  SourceCodeIcon,
  TerminalIcon,
  CodeIcon,
  Globe02Icon,
  Link01Icon,
  LockPasswordIcon,
  Key01Icon,
  // UI
  MoreHorizontalIcon,
  MoreVerticalIcon,
  Cancel01Icon,
  Tick01Icon,
  // Sound
  VolumeHighIcon,
  MuteIcon,
} from '@hugeicons/core-free-icons';

export interface HiProps extends Omit<HugeiconsProps, 'icon'> {}

function makeIcon(icon: unknown) {
  const Icon = function HiIcon(props: HiProps) {
    return (
      <HugeiconsIcon
        icon={icon as never}
        size={20}
        color="currentColor"
        strokeWidth={1.7}
        {...props}
      />
    );
  };
  return Icon;
}

// Navigation
export const HiHome = makeIcon(Home01Icon);
export const HiDashboard = makeIcon(DashboardSquare01Icon);
export const HiSettings = makeIcon(Settings01Icon);
export const HiMenu = makeIcon(Menu01Icon);
export const HiArrowLeft = makeIcon(ArrowLeft01Icon);
export const HiArrowRight = makeIcon(ArrowRight01Icon);
export const HiArrowUp = makeIcon(ArrowUp01Icon);
export const HiArrowDown = makeIcon(ArrowDown01Icon);
export const HiChevronLeft = makeIcon(ChevronLeftIcon);
export const HiChevronRight = makeIcon(ChevronRightIcon);
export const HiChevronUp = makeIcon(ChevronUpIcon);
export const HiChevronDown = makeIcon(ChevronDownIcon);
export const HiPanelLeft = makeIcon(PanelLeftIcon);
export const HiPanelLeftClose = makeIcon(PanelLeftCloseIcon);
export const HiPanelLeftOpen = makeIcon(PanelLeftOpenIcon);

// Actions
export const HiAdd = makeIcon(Add01Icon);
export const HiEdit = makeIcon(Edit02Icon);
export const HiDelete = makeIcon(Delete01Icon);
export const HiCopy = makeIcon(Copy01Icon);
export const HiDownload = makeIcon(Download01Icon);
export const HiUpload = makeIcon(Upload01Icon);
export const HiSearch = makeIcon(Search01Icon);
export const HiFilter = makeIcon(FilterIcon);
export const HiRefresh = makeIcon(RefreshIcon);

// Status
export const HiCheck = makeIcon(CheckmarkCircle02Icon);
export const HiAlert = makeIcon(AlertCircleIcon);
export const HiInfo = makeIcon(InformationCircleIcon);
export const HiLoading = makeIcon(Loading03Icon);

// Content
export const HiBell = makeIcon(Notification03Icon);
export const HiMail = makeIcon(Mail01Icon);
export const HiCalendar = makeIcon(Calendar01Icon);
export const HiClock = makeIcon(Clock01Icon);
export const HiUser = makeIcon(UserIcon);
export const HiTeam = makeIcon(UserGroupIcon);
export const HiLogout = makeIcon(Logout01Icon);
export const HiPalette = makeIcon(PaletteIcon);
export const HiSun = makeIcon(Sun02Icon);
export const HiMoon = makeIcon(Moon02Icon);
export const HiNotebook = makeIcon(Notebook01Icon);
export const HiNote = makeIcon(Note02Icon);
export const HiTimer = makeIcon(Timer02Icon);
export const HiPlay = makeIcon(PlayIcon);
export const HiPause = makeIcon(PauseIcon);

// Data / Charts
export const HiLineChart = makeIcon(ChartLineData01Icon);
export const HiBarChart = makeIcon(AnalyticsUpIcon);
export const HiPieChart = makeIcon(PieChartIcon);
export const HiAnalytics = makeIcon(Analytics01Icon);
export const HiTarget = makeIcon(Target01Icon);
export const HiFlash = makeIcon(FlashIcon);
export const HiActivity = makeIcon(Activity03Icon);

// Ads / Business
export const HiDollar = makeIcon(DollarCircleIcon);
export const HiCard = makeIcon(CreditCardIcon);
export const HiMegaphone = makeIcon(Megaphone01Icon);
export const HiRocket = makeIcon(RocketIcon);
export const HiImage = makeIcon(Image02Icon);
export const HiVideo = makeIcon(VideoReplayIcon);
export const HiBriefcase = makeIcon(Briefcase01Icon);
export const HiBuilding = makeIcon(Building01Icon);
export const HiShield = makeIcon(Shield01Icon);

// Dev
export const HiCode = makeIcon(SourceCodeIcon);
export const HiTerminal = makeIcon(TerminalIcon);
export const HiCodeTags = makeIcon(CodeIcon);
export const HiGlobe = makeIcon(Globe02Icon);
export const HiLink = makeIcon(Link01Icon);
export const HiLock = makeIcon(LockPasswordIcon);
export const HiKey = makeIcon(Key01Icon);

// UI
export const HiMoreH = makeIcon(MoreHorizontalIcon);
export const HiMoreV = makeIcon(MoreVerticalIcon);
export const HiX = makeIcon(Cancel01Icon);
export const HiTick = makeIcon(Tick01Icon);

// Sound
export const HiVolume = makeIcon(VolumeHighIcon);
export const HiMute = makeIcon(MuteIcon);

// Raw passthrough
export { HugeiconsIcon } from '@hugeicons/react';
export type { HugeiconsProps } from '@hugeicons/react';
