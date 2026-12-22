import type {
  ClassApplicationStats,
  ContentHealth,
  GrowthPoint,
  HealthSection,
  HomeWord,
  PlatformRegistration,
  SupportTicketStats,
  TopContributor,
} from "../types";

export function sumGrowth(data?: GrowthPoint[]): number {
  return (data ?? []).reduce((sum, point) => sum + (Number(point.count) || 0), 0);
}

export function pickGrowthPeriod(
  weekly?: GrowthPoint[],
  monthly?: GrowthPoint[],
): "weekly" | "monthly" {
  return sumGrowth(weekly) === 0 && sumGrowth(monthly) > 0 ? "monthly" : "weekly";
}

export type NormalizedClassApplicationStats = {
  total: number;
  applied: number;
  matched: number;
  placementTestDone: number;
  contacted: number;
  cancelled: number;
  trailDone: number;
  enrolled: number;
  declined: number;
};

export type NormalizedSupportTicketStats = {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
};

function toNonNegativeNumber(value: unknown): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
}

function resolveTotal(value: unknown, fallback: number): number {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  return toNonNegativeNumber(value);
}

export function normalizeClassApplicationStats(
  data?: ClassApplicationStats | null,
): NormalizedClassApplicationStats {
  const normalized = {
    applied: toNonNegativeNumber(data?.applied),
    matched: toNonNegativeNumber(data?.matched),
    placementTestDone: toNonNegativeNumber(data?.placementTestDone),
    contacted: toNonNegativeNumber(data?.contacted),
    cancelled: toNonNegativeNumber(data?.cancelled),
    trailDone: toNonNegativeNumber(data?.trailDone),
    enrolled: toNonNegativeNumber(data?.enrolled),
    declined: toNonNegativeNumber(data?.declined),
  };
  const stageTotal = Object.values(normalized).reduce(
    (sum, count) => sum + count,
    0,
  );

  return {
    total: resolveTotal(data?.total, stageTotal),
    ...normalized,
  };
}

export function getOpenClassApplications(
  data?: ClassApplicationStats | null,
): number {
  const normalized = normalizeClassApplicationStats(data);
  return (
    normalized.applied +
    normalized.matched +
    normalized.placementTestDone +
    normalized.contacted +
    normalized.trailDone
  );
}

export function normalizeSupportTicketStats(
  data?: SupportTicketStats | null,
): NormalizedSupportTicketStats {
  const normalized = {
    open: toNonNegativeNumber(data?.open),
    inProgress: toNonNegativeNumber(data?.inProgress),
    resolved: toNonNegativeNumber(data?.resolved),
    closed: toNonNegativeNumber(data?.closed),
  };
  const stageTotal = Object.values(normalized).reduce(
    (sum, count) => sum + count,
    0,
  );

  return {
    total: resolveTotal(data?.total, stageTotal),
    ...normalized,
  };
}

export function getOpenSupportTickets(
  data?: SupportTicketStats | null,
): number {
  return normalizeSupportTicketStats(data).open;
}

export function getPendingWords(words?: HomeWord[]): HomeWord[] {
  return (words ?? [])
    .filter((word) => word.status?.toLowerCase() === "pending")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export type HealthRow = {
  key: keyof ContentHealth;
  labelKey: string;
  fallback: string;
  href: string;
  permission?: string;
  section: HealthSection;
};

function normalizeSection(section?: Partial<HealthSection> | null): HealthSection {
  return {
    count: Number(section?.count ?? section?.total) || 0,
    approved: Number(section?.approved) || 0,
    pending: Number(section?.pending) || 0,
    rejected: Number(section?.rejected) || 0,
    lastAdded: section?.lastAdded ?? null,
    lastAddedLabel: section?.lastAddedLabel ?? null,
  };
}

export function getHealthRows(health?: ContentHealth): HealthRow[] {
  if (!health) return [];

  return [
    {
      key: "dictionaryHealth",
      labelKey: "sidebar.dictionary",
      fallback: "Dictionary",
      href: "/guonopedia/dictionary",
      permission: "view_word",
      section: normalizeSection(
        health.dictionaryHealth ?? health.dictionary,
      ),
    },
    {
      key: "expressionHealth",
      labelKey: "sidebar.expressions",
      fallback: "Expressions",
      href: "/guonopedia/expressions",
      permission: "view_expression",
      section: normalizeSection(
        health.expressionHealth ?? health.expressionsHealth ?? health.expressions,
      ),
    },
    {
      key: "customHealth",
      labelKey: "sidebar.customs",
      fallback: "Customs & Traditions",
      href: "/guonopedia/customs",
      permission: "view_custom",
      section: normalizeSection(
        health.customHealth ?? health.customsHealth ?? health.customs,
      ),
    },
    {
      key: "placeHealth",
      labelKey: "sidebar.places",
      fallback: "Places",
      href: "/guonopedia/places",
      permission: "view_place",
      section: normalizeSection(
        health.placeHealth ?? health.placesHealth ?? health.places,
      ),
    },
    {
      key: "nameHealth",
      labelKey: "sidebar.names",
      fallback: "Names",
      href: "/guonopedia/names",
      section: normalizeSection(
        health.nameHealth ?? health.namesHealth ?? health.names,
      ),
    },
    {
      key: "notableFigureHealth",
      labelKey: "sidebar.historicalFigures",
      fallback: "Figures",
      href: "/guonopedia/figures",
      permission: "view_figure",
      section: normalizeSection(
        health.notableFigureHealth ??
          health.figuresHealth ??
          health.figures,
      ),
    },
    {
      key: "folktaleHealth",
      labelKey: "sidebar.folktales",
      fallback: "Folktales",
      href: "/guonopedia/folktales",
      permission: "view_folktale",
      section: normalizeSection(
        health.folktaleHealth ??
          health.folktalesHealth ??
          health.folktales,
      ),
    },
  ];
}

export type AccountStatusRecord = {
  isActive?: boolean;
  isVerified?: boolean;
  suspensionReason?: string | null;
};

export type AccountStatusCounts = {
  active: number;
  pending: number;
  rejected: number;
};

export function deriveAccountStatusCounts(
  users: AccountStatusRecord[],
): AccountStatusCounts {
  return users.reduce<AccountStatusCounts>(
    (counts, user) => {
      if (user.isActive) {
        counts.active += 1;
      } else if (!user.isVerified) {
        counts.pending += 1;
      } else if (!user.suspensionReason) {
        counts.rejected += 1;
      }

      return counts;
    },
    { active: 0, pending: 0, rejected: 0 },
  );
}

export type PlatformRow = {
  key: string;
  platform: string | null;
  total: number;
};

export function getPlatformRows(data?: PlatformRegistration[]): PlatformRow[] {
  return (data ?? [])
    .map((row) => ({
      key: row.platform ?? "unspecified",
      platform: row.platform,
      total: Number(row.total) || 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export function getTopContributorName(
  contributor: TopContributor,
  fallback = "Contributor",
): string {
  const first =
    contributor.first_name ??
    contributor.firstName ??
    contributor.user?.firstName ??
    "";
  const last =
    contributor.last_name ??
    contributor.lastName ??
    contributor.user?.lastName ??
    "";
  const name = [first, last].filter(Boolean).join(" ").trim();

  return (
    name ||
    contributor.username ||
    contributor.user?.username ||
    contributor.email ||
    contributor.user?.email ||
    fallback
  );
}

export function getTopContributorCount(contributor: TopContributor): number {
  const raw =
    contributor.contributions ??
    contributor.approved_contributions ??
    contributor.total_contributions ??
    contributor.count ??
    contributor.total ??
    contributor.active_days ??
    0;

  return Number(raw) || 0;
}
