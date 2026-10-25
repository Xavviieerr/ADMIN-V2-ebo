// Single ownership area for Customs & Traditions domain/API types.
//
// Verified against the development API:
// - List rows omit coverImage, images, videoUrls, tags, viewCount and
//   rejectionReason; they carry a `submittedBy` object.
// - Detail carries `submittedById` only (no submitter object), plus sections,
//   metadata and rowVersion. `viewCount` increments on every GET.
// - Approve/reject responses omit `sections`, so they use
//   `CustomModerationResult` rather than `CustomDetail`.
// - Section create responses omit `entries`; entry endpoints return the entry.

import type { CustomCategory, CustomStatus } from "./constants";

export type { CustomCategory, CustomStatus };

/**
 * List-row submitter. The exact object shape was not captured field-by-field
 * during the audit; only `id` is relied on, everything else is best-effort.
 */
export type CustomSubmitter = {
  id: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
};

export type CustomListItem = {
  id: string;
  title: string;
  localTitle: string | null;
  /** Nullable on legacy records. */
  category: string | null;
  subCategory: string | null;
  shortDescription: string;
  introDescription: string | null;
  region: string | null;
  season: string | null;
  period: string | null;
  historicalOrigin: string | null;
  isStillPracticed: boolean | null;
  modernAdaptation: boolean | null;
  status: CustomStatus;
  submittedBy?: CustomSubmitter | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomEntry = {
  id: string;
  title: string;
  content: string;
  photos: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CustomSection = {
  id: string;
  title: string;
  order: number;
  /** Accepted by PATCH /sections; optional on reads. */
  overview?: string | null;
  entries: CustomEntry[];
};

/** POST /customs/{id}/sections excludes `entries` from its response. */
export type CustomSectionSummary = Omit<CustomSection, "entries">;

export type CustomDetail = Omit<CustomListItem, "submittedBy"> & {
  coverImage: string | null;
  images: string[];
  videoUrls: string[];
  tags: string[];
  viewCount: number;
  submittedById: string;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectedBy: string | null;
  rejectionReason: string | null;
  sections: CustomSection[];
  /** Always observed as an empty array; never sent back to the API. */
  metadata: unknown[];
  rowVersion: number;
  deletedAt: string | null;
};

/** Approve/reject responses omit `sections`. */
export type CustomModerationResult = Omit<CustomDetail, "sections">;

export type CustomsPage = {
  items: CustomListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type CustomsStats = {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
};

export type CustomEntryInput = {
  title: string;
  content: string;
  photos?: string[];
  order?: number;
};

export type CustomEntryUpdateInput = Partial<CustomEntryInput>;

/** Section payload accepted when nesting sections inside POST /customs. */
export type CustomSectionInput = {
  title: string;
  order?: number;
  overview?: string;
  entries?: CustomEntryInput[];
};

/** POST /sections silently discards nested entries, so they are typed out. */
export type CustomSectionCreateInput = Omit<CustomSectionInput, "entries">;

export type CustomSectionUpdateInput = Partial<CustomSectionCreateInput>;

export type CustomCreateInput = {
  title: string;
  category: CustomCategory;
  shortDescription: string;
  sections: CustomSectionInput[];
  localTitle?: string;
  subCategory?: string;
  introDescription?: string;
  coverImage?: string;
  images?: string[];
  videoUrls?: string[];
  region?: string;
  season?: string;
  period?: string;
  historicalOrigin?: string;
  isStillPracticed?: boolean | null;
  modernAdaptation?: boolean | null;
  tags?: string[];
};

/** PATCH /customs/{id}: partial, and never sends `sections`. */
export type CustomUpdateInput = Partial<Omit<CustomCreateInput, "sections">>;

export type CustomsSearchParams = {
  page?: string;
  search?: string;
  category?: string;
  subCategory?: string;
  status?: string;
  sortBy?: string;
  sortDir?: string;
  createdBy?: string;
};

export type CustomsToolbarFilters = {
  search: string;
  category: string;
  subCategory: string;
  status: string;
  sortBy: string;
  sortDir: string;
};

export type CustomsListQuery = CustomsToolbarFilters & {
  createdBy: string;
  page: number;
};
