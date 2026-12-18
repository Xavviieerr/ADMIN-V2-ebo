import type {
  ClassApplication,
  ClassApplicationsListParams,
  ClassApplicationsPage,
  UpdateClassApplicationStatusInput,
} from "../model/types";
import { apiGet, apiSend, type ApiToken } from "./client";
import { ClassesApiError } from "./errors";

function buildQuery(params: ClassApplicationsListParams): string {
  const query = new URLSearchParams();
  // The backend returns 500 when either pagination param is omitted.
  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.status) query.set("status", params.status);
  return `/classes/applications?${query.toString()}`;
}

function normalizePage(
  raw: unknown,
  params: ClassApplicationsListParams,
): ClassApplicationsPage {
  if (!raw || typeof raw !== "object") {
    throw new ClassesApiError(500, "Invalid class applications response");
  }

  const record = raw as Partial<ClassApplicationsPage>;
  const items = Array.isArray(record.items) ? record.items : [];
  const total = Number(record.total ?? items.length) || 0;
  const limit = Number(record.limit ?? params.limit) || params.limit;
  const page = Number(record.page ?? params.page) || params.page;
  const totalPages =
    Number(record.totalPages ?? (limit > 0 ? Math.ceil(total / limit) : 0)) || 0;

  return {
    items,
    total,
    totalPages,
    hasNext: Boolean(record.hasNext ?? page < totalPages),
    hasPrev: Boolean(record.hasPrev ?? page > 1),
    page,
    limit,
  };
}

export async function fetchClassApplications(
  params: ClassApplicationsListParams,
  token: ApiToken,
): Promise<ClassApplicationsPage> {
  const raw = await apiGet<unknown>(
    buildQuery(params),
    token,
    "Failed to load class applications",
  );
  return normalizePage(raw, params);
}

export async function fetchClassApplication(
  id: string,
  token: ApiToken,
): Promise<ClassApplication> {
  return apiGet<ClassApplication>(
    `/classes/applications/${encodeURIComponent(id)}`,
    token,
    "Failed to load this application",
  );
}

const SEARCH_FETCH_LIMIT = 100;
const SEARCH_FETCH_MAX_PAGES = 50;

/**
 * Fetch every application page so search can work across the full dataset even
 * though the backend list endpoint does not expose a search parameter.
 */
export async function fetchAllClassApplicationsForSearch(
  params: Omit<ClassApplicationsListParams, "page" | "limit">,
  token: ApiToken,
): Promise<ClassApplication[]> {
  const first = await fetchClassApplications(
    { page: 1, limit: SEARCH_FETCH_LIMIT, status: params.status },
    token,
  );
  const items = [...first.items];
  const totalPages = Math.min(
    Math.max(first.totalPages || 1, 1),
    SEARCH_FETCH_MAX_PAGES,
  );

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchClassApplications(
      { page, limit: SEARCH_FETCH_LIMIT, status: params.status },
      token,
    );
    items.push(...next.items);
    if (!next.hasNext) break;
  }

  return items;
}

export async function updateClassApplicationStatus(
  id: string,
  input: UpdateClassApplicationStatusInput,
  token: ApiToken,
): Promise<ClassApplication | null> {
  return apiSend<ClassApplication | null>(
    `/classes/applications/${encodeURIComponent(id)}/status`,
    "PATCH",
    {
      status: input.status,
      assignedCoach: input.assignedCoach,
      internalNotes: input.internalNotes,
    },
    token,
    "Couldn't update application status. Please try again.",
  );
}
