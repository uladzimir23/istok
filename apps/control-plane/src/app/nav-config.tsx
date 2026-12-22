import {
  IconHome,
  IconMail,
  IconLayers,
  IconBriefcase,
  IconGear,
  type NavGroupConfig,
} from "@istok/design-system";

export const NAV_GROUPS: NavGroupConfig[] = [
  {
    heading: "Главная",
    items: [
      { to: "/", label: "Обзор", icon: <IconHome size={14} />, end: true },
    ],
  },
  {
    heading: "CRM",
    items: [
      { to: "/leads", label: "Заявки", icon: <IconMail size={14} /> },
    ],
  },
  {
    heading: "Контент",
    color: "oklch(68% 0.12 155)",
    items: [
      { to: "/products", label: "Товары", icon: <IconLayers size={14} /> },
      { to: "/projects", label: "Проекты", icon: <IconBriefcase size={14} /> },
    ],
  },
  {
    heading: "Система",
    color: "oklch(60% 0.05 265)",
    dim: true,
    items: [
      { to: "/settings", label: "Настройки", icon: <IconGear size={14} />, dim: true },
    ],
  },
];
