import type { ContributorScope } from "../../users/types";
import type {
  ContributorBreakdownEntry,
  ContributorsSummary,
} from "../types";

const KNOWN_STATUS_ORDER = [
  "pending",
  "approved",
  "rejected",
  "suspended",
] as const;

export type ContributorStatusTotal = {
  status: string;
  count: number;
};

export type ContributorScopeGroup = {
  scope: ContributorScope | null;
  total: number;
  statuses: ContributorStatusTotal[];
};

export type ContributorApplicationsOverview = {
  total: number;
  counts: {
    pending: number;
    approved: number;
    rejected: number;
    suspended: number;
  };
  statuses: ContributorStatusTotal[];
  statusSegments: ContributorStatusTotal[];
  groups: ContributorScopeGroup[];
  hasBreakdown: boolean;
};

function normalizeStatus(status: string | null | undefined): string {
  const value = (status ?? "").trim().toLowerCase();
  return value || "unknown";
}

function sortStatusTotals(
  statuses: ContributorStatusTotal[],
): ContributorStatusTotal[] {
  const known = new Map<string, number>(
    KNOWN_STATUS_ORDER.map((status, index) => [status, index]),
  );

  return [...statuses].sort((a, b) => {
    const aIndex = known.get(a.status);
    const bIndex = known.get(b.status);
    if (aIndex !== undefined || bIndex !== undefined) {
      return (aIndex ?? Number.MAX_SAFE_INTEGER) - (bIndex ?? Number.MAX_SAFE_INTEGER);
    }
    return b.count - a.count || a.status.localeCompare(b.status);
  });
}

export type ContributorPieStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type ContributorPieSegment = {
  status: ContributorPieStatus;
  count: number;
  percentage: number;
};

const PIE_STATUS_ORDER: readonly ContributorPieStatus[] = [
  "pending",
  "approved",
  "rejected",
  "suspended",
];

export function getContributorPieSegments(
  overview: ContributorApplicationsOverview,
): ContributorPieSegment[] {
  const pieTotal = PIE_STATUS_ORDER.reduce(
    (sum, status) => sum + (overview.counts[status] ?? 0),
    0,
  );

  return PIE_STATUS_ORDER.map((status) => {
    const count = overview.counts[status] ?? 0;
    return {
      status,
      count,
      percentage: pieTotal > 0 ? (count / pieTotal) * 100 : 0,
    };
  });
}

export function summarizeContributorApplications(
  summary: ContributorsSummary | undefined,
): ContributorApplicationsOverview {
  const breakdown: ContributorBreakdownEntry[] = summary?.breakdown ?? [];
  const statusMap = new Map<string, number>();
  const groupsMap = new Map<string, ContributorScopeGroup>();
  let breakdownTotal = 0;

  breakdown.forEach((entry) => {
    const count = Math.max(0, Number(entry.count) || 0);
    const status = normalizeStatus(entry.status);
    const scopeKey = entry.scope ?? "general";

    breakdownTotal += count;
    statusMap.set(status, (statusMap.get(status) ?? 0) + count);

    const group = groupsMap.get(scopeKey) ?? {
      scope: entry.scope ?? null,
      total: 0,
      statuses: [],
    };
    group.total += count;
    const statusEntry = group.statuses.find((item) => item.status === status);
    if (statusEntry) {
      statusEntry.count += count;
    } else {
      group.statuses.push({ status, count });
    }
    groupsMap.set(scopeKey, group);
  });

  const counts = KNOWN_STATUS_ORDER.reduce(
    (acc, status) => {
      acc[status] = statusMap.get(status) ?? 0;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0, suspended: 0 },
  );

  const statuses: ContributorStatusTotal[] = KNOWN_STATUS_ORDER.map(
    (status) => ({
      status,
      count: statusMap.get(status) ?? 0,
    }),
  );

  statusMap.forEach((count, status) => {
    if (!(KNOWN_STATUS_ORDER as readonly string[]).includes(status)) {
      statuses.push({ status, count });
    }
  });

  const sortedStatuses = sortStatusTotals(statuses);
  const groups = Array.from(groupsMap.values())
    .map((group) => ({
      ...group,
      statuses: sortStatusTotals(group.statuses),
    }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        (a.scope ?? "").localeCompare(b.scope ?? ""),
    );

  return {
    total: Number(summary?.total) || breakdownTotal,
    counts,
    statuses: sortedStatuses,
    statusSegments: sortedStatuses.filter((item) => item.count > 0),
    groups,
    hasBreakdown: breakdown.length > 0,
  };
}
