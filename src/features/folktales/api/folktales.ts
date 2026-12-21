// Ownership for all /folktales endpoints used by the admin dashboard.
//
// Verified contracts (development API):
// - envelope {data, message}; GET /folktales returns
//   {items,total,page,limit,totalPages,hasNext,hasPrev}.
// - The list accepts only page, limit, search, type and status. There is no
//   sorting.
// - GET /folktales/admin/{id} does NOT increment viewCount and is the only
//   detail endpoint this feature uses.
// - POST /folktales accepts nested illustrations, characters and glossary and
//   returns the full record. New records always start as `draft`.
// - PATCH /folktales/admin/{id} works in every status for core fields, but
//   rejects nested arrays, `status` and counters.
// - Child create/update works only in draft/pending/rejected; approved and
//   archived records are locked. Child delete endpoints exist but currently
//   fail on the backend (see hooks/useFolktaleSections.ts).

import { FOLKTALES_LIST_LIMIT } from "../model/constants";
import { fetchProvinces } from "@/features/shared/api/fetch-provinces";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import type {
  FolktaleCharacter,
  FolktaleCharacterInput,
  FolktaleCharacterUpdateInput,
  FolktaleCreateInput,
  FolktaleDetail,
  FolktaleGlossaryInput,
  FolktaleGlossaryTerm,
  FolktaleGlossaryUpdateInput,
  FolktaleIllustration,
  FolktaleIllustrationInput,
  FolktaleIllustrationUpdateInput,
  FolktaleUpdateInput,
  FolktalesPage,
  FolktalesStats,
} from "../model/types";
import {
  apiDelete,
  apiGet,
  apiSend,
  apiUploadFolktaleImage,
  type ApiToken,
  type FolktaleImageSizes,
} from "./client";

export type { FolktaleImageSizes } from "./client";

export type ListFolktalesParams = {
  search?: string;
  page?: number | string;
  limit?: number;
  type?: string;
  status?: string;
};

export function buildFolktalesQuery(params: ListFolktalesParams): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.page !== undefined && params.page !== "") {
    query.set("page", String(params.page));
  }
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  const encoded = query.toString();
  return encoded ? `/folktales?${encoded}` : "/folktales";
}

export async function fetchFolktalesStats(
  token: ApiToken,
): Promise<FolktalesStats | null> {
  const data = await apiGet<FolktalesStats>(
    "/folktales/stats",
    token,
    "Failed to fetch folktale statistics",
  );
  return data ?? null;
}

export type ListAdminFolktalesParams = {
  search?: string;
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
};

export function buildAdminFolktalesQuery(
  params: ListAdminFolktalesParams,
): string {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? FOLKTALES_LIST_LIMIT));
  if (params.search) query.set("search", params.search);
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  return `/folktales/admin?${query.toString()}`;
}

/** Admin-only searchable folktale list, used by the expression origin picker. */
export async function fetchAdminFolktalesList(
  params: ListAdminFolktalesParams,
  token: ApiToken,
): Promise<FolktalesPage> {
  return apiGet<FolktalesPage>(
    buildAdminFolktalesQuery(params),
    token,
    "Failed to fetch folktales",
  );
}

export async function fetchFolktalesList(
  params: ListFolktalesParams,
  token: ApiToken,
): Promise<FolktalesPage> {
  return apiGet<FolktalesPage>(
    buildFolktalesQuery({ limit: FOLKTALES_LIST_LIMIT, ...params }),
    token,
    "Failed to fetch folktales",
  );
}

/** Admin detail. Never use the public GET, which increments viewCount. */
export async function fetchFolktaleDetail(
  token: ApiToken,
  id: string,
): Promise<FolktaleDetail> {
  return apiGet<FolktaleDetail>(
    `/folktales/admin/${id}`,
    token,
    "Failed to fetch folktale",
  );
}

export async function createFolktale(
  input: FolktaleCreateInput,
  token: ApiToken,
): Promise<FolktaleDetail> {
  return apiSend<FolktaleDetail>(
    "/folktales",
    "POST",
    input,
    token,
    "Failed to create folktale",
  );
}

export async function updateFolktale(
  id: string,
  input: FolktaleUpdateInput,
  token: ApiToken,
): Promise<FolktaleDetail> {
  return apiSend<FolktaleDetail>(
    `/folktales/admin/${id}`,
    "PATCH",
    input,
    token,
    "Failed to update folktale",
  );
}

export async function deleteFolktale(
  id: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(`/folktales/admin/${id}`, token, "Failed to delete folktale");
}

// ---------------------------------------------------------------------------
// Workflow transitions
// ---------------------------------------------------------------------------

export async function submitFolktale(
  id: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/submit`,
    "POST",
    {},
    token,
    "Failed to submit folktale for review",
  );
}

export async function withdrawFolktale(
  id: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/withdraw`,
    "POST",
    {},
    token,
    "Failed to withdraw folktale",
  );
}

export async function approveFolktale(
  id: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/approve`,
    "PATCH",
    {},
    token,
    "Failed to approve folktale",
  );
}

export async function rejectFolktale(
  id: string,
  reason: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/reject`,
    "PATCH",
    { reason },
    token,
    "Failed to reject folktale",
  );
}

export async function archiveFolktale(
  id: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/archive`,
    "PATCH",
    {},
    token,
    "Failed to archive folktale",
  );
}

export async function unarchiveFolktale(
  id: string,
  token: ApiToken,
): Promise<unknown> {
  return apiSend<unknown>(
    `/folktales/${id}/unarchive`,
    "PATCH",
    {},
    token,
    "Failed to restore folktale",
  );
}

// ---------------------------------------------------------------------------
// Nested content
// ---------------------------------------------------------------------------

export async function addFolktaleIllustration(
  folktaleId: string,
  input: FolktaleIllustrationInput,
  token: ApiToken,
): Promise<FolktaleIllustration> {
  return apiSend<FolktaleIllustration>(
    `/folktales/${folktaleId}/illustrations`,
    "POST",
    input,
    token,
    "Failed to add illustration",
  );
}

export async function updateFolktaleIllustration(
  folktaleId: string,
  illustrationId: string,
  input: FolktaleIllustrationUpdateInput,
  token: ApiToken,
): Promise<FolktaleIllustration | null> {
  return apiSend<FolktaleIllustration | null>(
    `/folktales/${folktaleId}/illustrations/${illustrationId}`,
    "PATCH",
    input,
    token,
    "Failed to update illustration",
  );
}

export async function deleteFolktaleIllustration(
  folktaleId: string,
  illustrationId: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/folktales/${folktaleId}/illustrations/${illustrationId}`,
    token,
    "Failed to delete illustration",
  );
}

export async function addFolktaleCharacter(
  folktaleId: string,
  input: FolktaleCharacterInput,
  token: ApiToken,
): Promise<FolktaleCharacter> {
  return apiSend<FolktaleCharacter>(
    `/folktales/${folktaleId}/characters`,
    "POST",
    input,
    token,
    "Failed to add character",
  );
}

export async function updateFolktaleCharacter(
  folktaleId: string,
  characterId: string,
  input: FolktaleCharacterUpdateInput,
  token: ApiToken,
): Promise<FolktaleCharacter | null> {
  return apiSend<FolktaleCharacter | null>(
    `/folktales/${folktaleId}/characters/${characterId}`,
    "PATCH",
    input,
    token,
    "Failed to update character",
  );
}

/**
 * The route exists, but the backend currently always returns 400
 * ("property id should not exist", "folktaleId must be a string").
 * The UI that calls this is commented out until the backend is fixed.
 */
export async function deleteFolktaleCharacter(
  folktaleId: string,
  characterId: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/folktales/${folktaleId}/characters/${characterId}`,
    token,
    "Failed to delete character",
  );
}

export async function addFolktaleGlossaryTerm(
  folktaleId: string,
  input: FolktaleGlossaryInput,
  token: ApiToken,
): Promise<FolktaleGlossaryTerm> {
  return apiSend<FolktaleGlossaryTerm>(
    `/folktales/${folktaleId}/glossary`,
    "POST",
    input,
    token,
    "Failed to add glossary term",
  );
}

export async function updateFolktaleGlossaryTerm(
  folktaleId: string,
  glossaryId: string,
  input: FolktaleGlossaryUpdateInput,
  token: ApiToken,
): Promise<FolktaleGlossaryTerm | null> {
  return apiSend<FolktaleGlossaryTerm | null>(
    `/folktales/${folktaleId}/glossary/${glossaryId}`,
    "PATCH",
    input,
    token,
    "Failed to update glossary term",
  );
}

/**
 * The route exists, but the backend currently always returns 500.
 * The UI that calls this is commented out until the backend is fixed.
 */
export async function deleteFolktaleGlossaryTerm(
  folktaleId: string,
  glossaryId: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/folktales/${folktaleId}/glossary/${glossaryId}`,
    token,
    "Failed to delete glossary term",
  );
}

export async function fetchFolktaleRegions(
  token: ApiToken,
): Promise<ProvinceOption[]> {
  return fetchProvinces(token);
}

export async function uploadFolktaleImage(
  file: File,
  token: ApiToken,
): Promise<FolktaleImageSizes> {
  return apiUploadFolktaleImage(file, token);
}
