import {
  CLASSES_LIST_PATH,
  isClassApplicationStatus,
} from "./constants";
import type { ClassApplicationsListQuery, ClassApplicationsSearchParams } from "./types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function parseClassApplicationsQuery(
  searchParams: ClassApplicationsSearchParams,
): ClassApplicationsListQuery {
  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
  const status = searchParams.status ?? "";
  return {
    page,
    status: isClassApplicationStatus(status) ? status : "",
    search: (searchParams.search ?? "").trim(),
  };
}

export function classesListHref(
  query: Omit<ClassApplicationsListQuery, "page" | "search"> & {
    page?: number;
    search?: string;
  },
): string {
  const params = new URLSearchParams();
  const search = query.search?.trim();
  if (search) params.set("search", search);
  if (query.status) params.set("status", query.status);
  params.set("page", String(query.page && query.page >= 1 ? query.page : 1));
  return `${CLASSES_LIST_PATH}?${params.toString()}`;
}
