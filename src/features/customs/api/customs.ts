// Ownership for all /customs endpoints used by the admin dashboard.
//
// Verified contracts (development API):
// - envelope {data, message}; GET /customs returns
//   {items,total,page,limit,totalPages,hasNext,hasPrev}.
// - sortBy supports createdAt, updatedAt and title; the other filters are
//   search, status, category, subCategory, createdBy.
// - POST /customs uses a strict whitelist (unknown keys and `status` 400) and
//   409s on an exact duplicate title.
// - PATCH /customs/{id} is partial and never accepts `sections`/`status`.
// - approve/reject responses omit `sections`; callers merge, not replace.
// - POST /sections returns the section WITHOUT `entries`, and silently
//   discards nested entries. Add entries one by one afterwards.
// - GET /customs/{id} increments viewCount, so never refetch speculatively.

import { CUSTOMS_LIST_LIMIT } from "../model/constants";
import type {
  CustomCreateInput,
  CustomDetail,
  CustomEntry,
  CustomEntryInput,
  CustomEntryUpdateInput,
  CustomModerationResult,
  CustomSectionCreateInput,
  CustomSectionSummary,
  CustomSectionUpdateInput,
  CustomUpdateInput,
  CustomsPage,
  CustomsStats,
} from "../model/types";
import {
  apiDelete,
  apiGet,
  apiSend,
  apiUploadCustomImage,
  type ApiToken,
  type CustomImageSizes,
} from "./client";

export type { CustomImageSizes } from "./client";

export type ListCustomsParams = {
  search?: string;
  page?: number | string;
  limit?: number;
  sortBy?: string;
  sortDir?: string;
  status?: string;
  category?: string;
  subCategory?: string;
  createdBy?: string;
};

export function buildCustomsQuery(params: ListCustomsParams): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.page !== undefined && params.page !== "") query.set("page", String(params.page));
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.sortDir) query.set("sortDir", params.sortDir);
  if (params.status) query.set("status", params.status);
  if (params.category) query.set("category", params.category);
  if (params.subCategory) query.set("subCategory", params.subCategory);
  if (params.createdBy) query.set("createdBy", params.createdBy);
  const encoded = query.toString();
  return encoded ? `/customs?${encoded}` : "/customs";
}

export async function fetchCustomsStats(token: ApiToken): Promise<CustomsStats | null> {
  const data = await apiGet<CustomsStats>("/customs/stats", token, "Failed to fetch custom statistics");
  return data ?? null;
}

export async function fetchCustomsList(
  params: ListCustomsParams,
  token: ApiToken,
): Promise<CustomsPage> {
  return apiGet<CustomsPage>(
    buildCustomsQuery({
      limit: CUSTOMS_LIST_LIMIT,
      sortBy: "createdAt",
      sortDir: "DESC",
      ...params,
    }),
    token,
    "Failed to fetch customs",
  );
}

export async function fetchSingleCustom(token: ApiToken, id: string): Promise<CustomDetail> {
  return apiGet<CustomDetail>(`/customs/${id}`, token, "Failed to fetch custom");
}

export async function createCustom(
  input: CustomCreateInput,
  token: ApiToken,
): Promise<CustomDetail> {
  return apiSend<CustomDetail>("/customs", "POST", input, token, "Failed to create custom");
}

export async function updateCustom(
  id: string,
  input: CustomUpdateInput,
  token: ApiToken,
): Promise<CustomDetail> {
  return apiSend<CustomDetail>(`/customs/${id}`, "PATCH", input, token, "Failed to update custom");
}

export async function approveCustom(
  id: string,
  token: ApiToken,
): Promise<CustomModerationResult> {
  return apiSend<CustomModerationResult>(
    `/customs/${id}/approve`,
    "PATCH",
    {},
    token,
    "Failed to approve custom",
  );
}

export async function rejectCustom(
  id: string,
  reason: string,
  token: ApiToken,
): Promise<CustomModerationResult> {
  return apiSend<CustomModerationResult>(
    `/customs/${id}/reject`,
    "PATCH",
    { reason },
    token,
    "Failed to reject custom",
  );
}

export async function deleteCustom(id: string, token: ApiToken): Promise<void> {
  await apiDelete(`/customs/${id}`, token, "Failed to delete custom");
}

export async function addCustomSection(
  customId: string,
  input: CustomSectionCreateInput,
  token: ApiToken,
): Promise<CustomSectionSummary> {
  return apiSend<CustomSectionSummary>(
    `/customs/${customId}/sections`,
    "POST",
    input,
    token,
    "Failed to add section",
  );
}

export async function updateCustomSection(
  customId: string,
  sectionId: string,
  input: CustomSectionUpdateInput,
  token: ApiToken,
): Promise<CustomSectionSummary | null> {
  return apiSend<CustomSectionSummary | null>(
    `/customs/${customId}/sections/${sectionId}`,
    "PATCH",
    input,
    token,
    "Failed to update section",
  );
}

export async function deleteCustomSection(
  customId: string,
  sectionId: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/customs/${customId}/sections/${sectionId}`,
    token,
    "Failed to delete section",
  );
}

export async function addCustomEntry(
  customId: string,
  sectionId: string,
  input: CustomEntryInput,
  token: ApiToken,
): Promise<CustomEntry> {
  return apiSend<CustomEntry>(
    `/customs/${customId}/sections/${sectionId}/entries`,
    "POST",
    input,
    token,
    "Failed to add entry",
  );
}

export async function updateCustomEntry(
  customId: string,
  sectionId: string,
  entryId: string,
  input: CustomEntryUpdateInput,
  token: ApiToken,
): Promise<CustomEntry | null> {
  return apiSend<CustomEntry | null>(
    `/customs/${customId}/sections/${sectionId}/entries/${entryId}`,
    "PATCH",
    input,
    token,
    "Failed to update entry",
  );
}

export async function deleteCustomEntry(
  customId: string,
  sectionId: string,
  entryId: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/customs/${customId}/sections/${sectionId}/entries/${entryId}`,
    token,
    "Failed to delete entry",
  );
}

export async function uploadCustomImage(
  file: File,
  token: ApiToken,
): Promise<CustomImageSizes> {
  return apiUploadCustomImage(file, token);
}
