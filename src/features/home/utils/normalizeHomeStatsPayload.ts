import type {
  ClassApplicationStats,
  HomeStats,
  PlatformRegistration,
  SupportTicketStats,
} from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function pickRecord(...values: unknown[]): Record<string, unknown> | undefined {
  return values.find((value): value is Record<string, unknown> =>
    isRecord(value),
  );
}

function pickArray(...values: unknown[]): unknown[] | undefined {
  return values.find((value): value is unknown[] => Array.isArray(value));
}

/**
 * Unwraps the `/admin/dashboard` envelope and tolerates deployments that place
 * the operational summaries inside `stats` instead of at the top level.
 */
export function normalizeHomeStatsPayload(raw: unknown): HomeStats | undefined {
  if (!isRecord(raw)) return undefined;

  const body =
    "data" in raw && raw.data !== undefined && raw.data !== null
      ? raw.data
      : raw;
  if (!isRecord(body)) return undefined;

  const summary = isRecord(body.stats) ? body.stats : undefined;
  const classApplication = pickRecord(
    body.classApplication,
    summary?.classApplication,
  );
  const supportTicket = pickRecord(
    body.supportTicket,
    summary?.supportTicket,
  );
  const registrationRows = pickArray(
    body.registrationByPlatform,
    summary?.registrationByPlatform,
  );

  return {
    ...(body as unknown as HomeStats),
    stats: summary as unknown as HomeStats["stats"],
    classApplication: classApplication as ClassApplicationStats | undefined,
    supportTicket: supportTicket as SupportTicketStats | undefined,
    registrationByPlatform: registrationRows?.filter(
      (row): row is Record<string, unknown> => isRecord(row),
    ) as unknown as PlatformRegistration[] | undefined,
  };
}
