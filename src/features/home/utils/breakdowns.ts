import type {
  ClassApplicationStats,
  PlatformRegistration,
  SupportTicketStats,
} from "../types";
import {
  getPlatformRows,
  normalizeClassApplicationStats,
  normalizeSupportTicketStats,
} from "./dashboard";

export type BreakdownTone =
  | "neutral"
  | "positive"
  | "warning"
  | "critical"
  | "info"
  | "muted"
  | "accent";

export type BreakdownMetric = {
  key: string;
  value: number;
  tone: BreakdownTone;
};

export type BreakdownView = {
  total: number;
  metrics: BreakdownMetric[];
};

export type PlatformBreakdownMetric = BreakdownMetric & {
  platform: string | null;
};

export type PlatformBreakdownView = {
  total: number;
  metrics: PlatformBreakdownMetric[];
};

export function buildClassApplicationBreakdown(
  data?: ClassApplicationStats | null,
): BreakdownView | null {
  if (!data) return null;

  const stats = normalizeClassApplicationStats(data);
  return {
    total: stats.total,
    metrics: [
      { key: "applied", value: stats.applied, tone: "neutral" },
      { key: "contacted", value: stats.contacted, tone: "neutral" },
      {
        key: "placementTestDone",
        value: stats.placementTestDone,
        tone: "neutral",
      },
      { key: "matched", value: stats.matched, tone: "neutral" },
      { key: "trailDone", value: stats.trailDone, tone: "neutral" },
      { key: "enrolled", value: stats.enrolled, tone: "positive" },
      { key: "cancelled", value: stats.cancelled, tone: "critical" },
      { key: "declined", value: stats.declined, tone: "warning" },
    ],
  };
}

export function buildSupportTicketBreakdown(
  data?: SupportTicketStats | null,
): BreakdownView | null {
  if (!data) return null;

  const stats = normalizeSupportTicketStats(data);
  return {
    total: stats.total,
    metrics: [
      { key: "open", value: stats.open, tone: "warning" },
      { key: "inProgress", value: stats.inProgress, tone: "info" },
      { key: "resolved", value: stats.resolved, tone: "positive" },
      { key: "closed", value: stats.closed, tone: "muted" },
    ],
  };
}

const PLATFORM_TONES: BreakdownTone[] = [
  "neutral",
  "accent",
  "warning",
  "info",
];

export function buildPlatformBreakdown(
  data?: PlatformRegistration[],
): PlatformBreakdownView | null {
  const rows = getPlatformRows(data);
  if (rows.length === 0) return null;

  return {
    total: rows.reduce((sum, row) => sum + row.total, 0),
    metrics: rows.map((row, index) => ({
      key: row.key,
      platform: row.platform,
      value: row.total,
      tone: PLATFORM_TONES[index % PLATFORM_TONES.length],
    })),
  };
}
