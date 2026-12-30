import type {
  AddRelatedExpressionInput,
  CreateExpressionInput,
  ExpressionDetail,
  ExpressionRegionOption,
  ExpressionRelation,
  ExpressionStats,
  ExpressionsListParams,
  ExpressionsPage,
  UpdateExpressionInput,
} from "../model/types";
import { apiDelete, apiGet, apiSend, type ApiToken } from "./client";
import { ExpressionsApiError } from "./errors";
import { fetchProvinces } from "@/features/shared/api/fetch-provinces";
import {
  filterExpressionsLocally,
  paginateExpressionItems,
} from "../model/list-filter";

function buildAdminExpressionsQuery(params: ExpressionsListParams): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.kind) query.set("kind", params.kind);
  if (params.status) query.set("status", params.status);
  if (params.language) query.set("language", params.language);
  if (params.theme) query.set("theme", params.theme);
  if (params.region) query.set("region", params.region);
  return `/admin/expressions/list?${query.toString()}`;
}

function normalizePage(raw: unknown, params: ExpressionsListParams): ExpressionsPage {
  if (Array.isArray(raw)) {
    const items = raw as ExpressionsPage["items"];
    const total = items.length;
    const totalPages = total > 0 ? Math.ceil(total / params.limit) : 0;
    return {
      items,
      total,
      page: params.page,
      limit: params.limit,
      totalPages,
      hasNext: false,
      hasPrev: params.page > 1,
    };
  }

  if (!raw || typeof raw !== "object") {
    throw new ExpressionsApiError(500, "Invalid expressions response");
  }

  const record = raw as Partial<ExpressionsPage> & { data?: ExpressionsPage["items"] };
  const items = Array.isArray(record.items)
    ? record.items
    : Array.isArray(record.data)
      ? record.data
      : [];
  const total = Number(record.total ?? items.length) || 0;
  const limit = Number(record.limit ?? params.limit) || params.limit;
  const page = Number(record.page ?? params.page) || params.page;
  const totalPages =
    Number(record.totalPages ?? (limit > 0 ? Math.ceil(total / limit) : 0)) || 0;

  return {
    items,
    total,
    page,
    limit,
    totalPages,
    hasNext: Boolean(record.hasNext ?? page < totalPages),
    hasPrev: Boolean(record.hasPrev ?? page > 1),
  };
}

export async function fetchExpressionsList(
  params: ExpressionsListParams,
  token: ApiToken,
): Promise<ExpressionsPage> {
  const raw = await apiGet<unknown>(
    buildAdminExpressionsQuery(params),
    token,
    "Failed to load expressions",
  );
  return normalizePage(raw, params);
}

export async function fetchExpressionStats(
  token: ApiToken,
): Promise<ExpressionStats> {
  return apiGet<ExpressionStats>(
    "/admin/expressions/stats",
    token,
    "Failed to load expression statistics",
  );
}

/**
 * Loads a hydrated page for the expressions list. When theme/region filters
 * are active (the backend silently ignores both), fetch all matching pages,
 * hydrate them, filter locally, and paginate the real result set so counts and
 * pagination stay honest.
 */
export async function fetchExpressionsPage(
  params: ExpressionsListParams,
  token: ApiToken,
): Promise<ExpressionsPage> {
  const hasLocalFilters = Boolean(params.theme || params.region);

  if (!hasLocalFilters) {
    const page = await fetchExpressionsList(params, token);
    if (page.items.length > 0) {
      return {
        ...page,
        items: await enrichExpressionListItems(page.items, token),
      };
    }
    return page;
  }

  const baseParams: ExpressionsListParams = {
    ...params,
    theme: undefined,
    region: undefined,
  };
  const fetchLimit = 100;
  const first = await fetchExpressionsList(
    { ...baseParams, page: 1, limit: fetchLimit },
    token,
  );
  let allItems = [...first.items];
  const totalPages = Number(first.totalPages) || 0;
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchExpressionsList(
      { ...baseParams, page, limit: fetchLimit },
      token,
    );
    allItems = [...allItems, ...next.items];
  }

  const hydrated = allItems.length
    ? await enrichExpressionListItems(allItems, token)
    : [];
  const filtered = filterExpressionsLocally(hydrated, {
    theme: params.theme ?? "",
    region: params.region ?? "",
  });
  return paginateExpressionItems(filtered, params.page, params.limit);
}

export async function fetchExpressionDetail(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail> {
  return apiGet<ExpressionDetail>(
    `/admin/expressions/${encodeURIComponent(id)}`,
    token,
    "Failed to load this expression",
  );
}

/**
 * GET /admin/expressions/list returns a slim item (no region, themes, or
 * meaning). Hydrate the current page from detail endpoints so list columns
 * show real backend values. Per-item failures leave the slim item intact.
 */
export async function enrichExpressionListItems(
  items: ExpressionDetail[] | ExpressionsPage["items"],
  token: ApiToken,
): Promise<ExpressionsPage["items"]> {
  return Promise.all(
    items.map(async (item) => {
      try {
        const detail = await fetchExpressionDetail(item.id, token);
        if (!detail?.id) return item;
        return {
          ...item,
          meaning: detail.meaning ?? item.meaning,
          answer: detail.answer ?? item.answer,
          region: detail.region ?? item.region,
          themes: detail.themes ?? item.themes,
          // AUDIO: disabled for now — uncomment when audio list display returns.
          // audioUrl: detail.audioUrl ?? item.audioUrl,
          playCount: detail.playCount ?? item.playCount,
          updatedAt: detail.updatedAt ?? item.updatedAt,
          submittedBy: detail.submittedBy ?? item.submittedBy,
          submittedById: detail.submittedById ?? item.submittedById,
        };
      } catch {
        return item;
      }
    }),
  );
}

export async function createExpression(
  input: CreateExpressionInput,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    "/expressions",
    "POST",
    input,
    token,
    "Couldn't create expression. Please try again.",
  );
}

export async function updateExpression(
  id: string,
  input: UpdateExpressionInput,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/admin/expressions/${encodeURIComponent(id)}`,
    "PATCH",
    input,
    token,
    "Couldn't update expression. Please try again.",
  );
}

/** PUT /expressions/{id}/themes — super-admin only on the backend. */
export async function setExpressionThemes(
  id: string,
  themeIds: string[],
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/expressions/${encodeURIComponent(id)}/themes`,
    "PUT",
    { themeIds },
    token,
    "Couldn't update expression themes. Please try again.",
  );
}

export async function fetchExpressionRegions(
  token: ApiToken,
): Promise<ExpressionRegionOption[]> {
  return fetchProvinces(token);
}

/** POST /expressions/{id}/submit — moves a draft into the moderation queue. */
export async function submitExpression(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/expressions/${encodeURIComponent(id)}/submit`,
    "POST",
    {},
    token,
    "Couldn't submit expression for review. Please try again.",
  );
}

/** POST /expressions/{id}/withdraw — returns a pending expression to drafts. */
export async function withdrawExpression(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/expressions/${encodeURIComponent(id)}/withdraw`,
    "POST",
    {},
    token,
    "Couldn't withdraw expression. Please try again.",
  );
}

export async function approveExpression(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/admin/expressions/${encodeURIComponent(id)}/approve`,
    "PATCH",
    {},
    token,
    "Couldn't approve expression. Please try again.",
  );
}

export async function rejectExpression(
  id: string,
  reason: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/admin/expressions/${encodeURIComponent(id)}/reject`,
    "PATCH",
    { reason },
    token,
    "Couldn't reject expression. Please try again.",
  );
}

export async function archiveExpression(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/admin/expressions/${encodeURIComponent(id)}/archive`,
    "PATCH",
    {},
    token,
    "Couldn't archive expression. Please try again.",
  );
}

export async function unarchiveExpression(
  id: string,
  token: ApiToken,
): Promise<ExpressionDetail | null> {
  return apiSend<ExpressionDetail | null>(
    `/admin/expressions/${encodeURIComponent(id)}/unarchive`,
    "PATCH",
    {},
    token,
    "Couldn't restore expression. Please try again.",
  );
}

export async function deleteExpression(id: string, token: ApiToken): Promise<void> {
  await apiDelete(
    `/admin/expressions/${encodeURIComponent(id)}`,
    token,
    "Couldn't delete expression. Please try again.",
  );
}

export async function addRelatedExpression(
  expressionId: string,
  input: AddRelatedExpressionInput,
  token: ApiToken,
): Promise<ExpressionRelation | null> {
  return apiSend<ExpressionRelation | null>(
    `/admin/expressions/${encodeURIComponent(expressionId)}/related`,
    "POST",
    {
      relatedExpressionId: input.relatedExpressionId,
      relationType: input.relationType,
      note: input.note,
    },
    token,
    "Couldn't add related expression. Please try again.",
  );
}

/**
 * The API historically named the path parameter `relatedId`; accept either the
 * related expression ID or the relation row ID by trying the expression ID
 * first and falling back on a 404 only (the first attempt never mutated).
 */
export async function removeRelatedExpression(
  expressionId: string,
  relation: Pick<ExpressionRelation, "id" | "relatedExpressionId">,
  token: ApiToken,
): Promise<void> {
  const basePath = `/admin/expressions/${encodeURIComponent(expressionId)}/related`;
  try {
    await apiDelete(
      `${basePath}/${encodeURIComponent(relation.relatedExpressionId)}`,
      token,
      "Couldn't remove related expression. Please try again.",
    );
    return;
  } catch (error) {
    const canRetry =
      error instanceof ExpressionsApiError &&
      error.isNotFound &&
      relation.id &&
      relation.id !== relation.relatedExpressionId;
    if (!canRetry) throw error;
  }

  await apiDelete(
    `${basePath}/${encodeURIComponent(relation.id)}`,
    token,
    "Couldn't remove related expression. Please try again.",
  );
}
