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

export const BREAKDOWN_CHART_COLORS = [
  "#39BCCB",
  "#E0A83B",
  "#A78BFA",
  "#22C55E",
  "#F472B6",
] as const;

export const CHART_MARGIN = {
  top: 20,
  right: 0,
  left: 0,
  bottom: 0,
} as const;

export const STATUS_BAR_COLORS = {
  approved: "bg-emerald-500/70",
  active: "bg-emerald-500/70",
  pending: "bg-amber-400/70",
  rejected: "bg-rose-500/70",
  suspended: "bg-slate-400/70",
} as const;

export const STATUS_TEXT_COLORS = {
  approved: "text-emerald-300",
  active: "text-emerald-300",
  pending: "text-amber-200",
  rejected: "text-rose-300",
  suspended: "text-slate-300",
} as const;

/** Ring/stroke shades that match the Accounts by status bar colors. */
export const STATUS_RING_COLORS = {
  approved: "text-emerald-500/70",
  active: "text-emerald-500/70",
  pending: "text-amber-400/70",
  rejected: "text-rose-500/70",
  suspended: "text-slate-400/70",
} as const;

/** Chart fills matching the status bar colors, including their 70% alpha. */
export const STATUS_CHART_COLORS = {
  approved: "#10b981b3",
  active: "#10b981b3",
  pending: "#fbbf24b3",
  rejected: "#f43f5eb3",
  suspended: "#94a3b8b3",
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
  {
    key: "folktales",
    labelKey: "sidebar.folktales",
    fallback: "Folktales",
    viewPermission: "view_folktale",
    moderatePermission: "moderate_folktale",
    detailPath: "/guonopedia/folktales",
  },
];

export const SCHEDULE_MAX_DAYS = 30;
