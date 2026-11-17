import type {
  ContentHealth,
  GrowthPoint,
  HealthSection,
  HomeWord,
  PlatformRegistration,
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
