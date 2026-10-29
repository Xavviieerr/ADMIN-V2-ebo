import type { ModerationType } from "./types";

export const HOME_API = {
  STATS: "/admin/dashboard",
  WORD_OF_THE_DAY: "/admin/word-of-the-day",
  SEARCH: "/search",
} as const;

export const WORD_SEARCH_PARAMS = {
  MODE: "partial",
  LANG: "urhobo",
  LIMIT: 5,
} as const;

export const CHART_COLORS = {
  STROKE: "#02474F",
  FILL: "#39BCCB3D",
  BAR: "#E0A83B",
  BAR_SOFT: "#E0A83B33",
  GRID: "#2A2A2A",
  AXIS: "#A2A1A8",
  TEAL: "#39BCCB",
  RED: "#EF4444",
  GREEN: "#22C55E",
} as const;

export const CHART_MARGIN = {
  top: 20,
  right: 0,
  left: 0,
  bottom: 0,
} as const;

export const STATUS_BAR_COLORS = {
  approved: "bg-green-500",
  active: "bg-green-500",
  pending: "bg-amber-400",
  rejected: "bg-red-500",
} as const;

export const STATUS_TEXT_COLORS = {
  approved: "text-green-400",
  active: "text-green-400",
  pending: "text-amber-300",
  rejected: "text-red-400",
} as const;

export type ModerationTypeConfig = {
  key: ModerationType;
  labelKey: string;
  fallback: string;
  viewPermission: string;
  moderatePermission: string;
  detailPath: string;
};

export const MODERATION_TYPES: ModerationTypeConfig[] = [
  {
    key: "word",
    labelKey: "sidebar.dictionary",
    fallback: "Dictionary",
    viewPermission: "view_word",
    moderatePermission: "moderate_word",
    detailPath: "/guonopedia/dictionary",
  },
  {
    key: "customs",
    labelKey: "sidebar.customs",
    fallback: "Customs & Traditions",
    viewPermission: "view_custom",
    moderatePermission: "moderate_custom",
    detailPath: "/guonopedia/customs",
  },
  {
    key: "places",
    labelKey: "sidebar.places",
    fallback: "Places",
    viewPermission: "view_place",
    moderatePermission: "moderate_place",
    detailPath: "/guonopedia/places",
  },
  {
    key: "names",
    labelKey: "sidebar.names",
    fallback: "Names",
    viewPermission: "view_name",
    moderatePermission: "moderate_name",
    detailPath: "/guonopedia/names",
  },
  {
    key: "figures",
    labelKey: "sidebar.historicalFigures",
    fallback: "Figures",
    viewPermission: "view_figure",
    moderatePermission: "moderate_figure",
    detailPath: "/guonopedia/figures",
  },
];

export const DISABLED_MODERATION_TYPES = [
  {
    key: "proverbs",
    labelKey: "sidebar.proverbsAndIdioms",
    fallback: "Proverbs & Idioms",
  },
  {
    key: "folktales",
    labelKey: "sidebar.folktales",
    fallback: "Folktales",
  },
  {
    key: "community",
    labelKey: "home.community",
    fallback: "Community",
  },
] as const;

export const SCHEDULE_MAX_DAYS = 30;
