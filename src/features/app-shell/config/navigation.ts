import {
  Gamepad2,
  Volleyball,
  LanguagesIcon,
  HistoryIcon,
  BrainCog,
  Music,
  MapPin,
  LayoutDashboardIcon,
  UserIcon,
  BookOpenIcon,
  MessagesSquare,
  GraduationCap,
} from "lucide-react";
import { GlobeAltIcon } from "@heroicons/react/24/outline";
import { TreePalmIcon } from "lucide-react";
import { LucideIcon } from "lucide-react";

export type NavItem = {
  translationKey: string;
  href: string;
  icon: LucideIcon;
  permission: string | null;
  superAdminOnly?: boolean;
  children?: NavItem[];
};

export const navigation: NavItem[] = [
  {
    translationKey: "sidebar.home",
    href: "/home",
    icon: LayoutDashboardIcon,
    permission: null,
  },
  {
    translationKey: "sidebar.users",
    href: "/users",
    icon: UserIcon,
    permission: "view_user",
  },
  {
    translationKey: "sidebar.community",
    href: "/community",
    icon: MessagesSquare,
    permission: "view_community",
  },
  {
    translationKey: "sidebar.guonopedia",
    href: "#",
    icon: GlobeAltIcon,
    permission: null,
    children: [
      {
        translationKey: "sidebar.dictionary",
        href: "/guonopedia/dictionary",
        icon: BookOpenIcon,
        permission: "view_word",
      },
      {
        translationKey: "sidebar.names",
        href: "/guonopedia/names",
        icon: UserIcon,
        permission: null,
      },
      {
        translationKey: "sidebar.historicalFigures",
        href: "/guonopedia/figures",
        icon: HistoryIcon,
        permission: "view_figure",
      },
      {
        translationKey: "sidebar.places",
        href: "/guonopedia/places",
        icon: MapPin,
        permission: "view_place",
      },
      {
        translationKey: "sidebar.folktales",
        href: "/guonopedia/folktales",
        icon: BookOpenIcon,
        permission: "view_folktale",
      },
      {
        translationKey: "sidebar.expressions",
        href: "/guonopedia/expressions",
        icon: BrainCog,
        permission: "view_expression",
      },
      {
        translationKey: "sidebar.customs",
        href: "/guonopedia/customs",
        icon: LanguagesIcon,
        permission: "view_custom",
      },
    ],
  },
  {
    // Top-level options sit directly below Guonopedia in the sidebar.
    translationKey: "sidebar.classes",
    href: "/classes",
    icon: GraduationCap,
    permission: "view_class",
  },
  {
    translationKey: "sidebar.sports",
    href: "#",
    icon: Volleyball,
    permission: "view_sport",
  },
  {
    translationKey: "sidebar.traditionalMusic",
    href: "#",
    icon: Music,
    permission: "view_music",
  },
  {
    translationKey: "sidebar.quiz",
    href: "/games",
    icon: Gamepad2,
    permission: null,
  },
  {
    translationKey: "sidebar.province",
    href: "/province",
    icon: TreePalmIcon,
    permission: "view_province",
  },
];
