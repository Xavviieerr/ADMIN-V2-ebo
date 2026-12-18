import {
  EXPRESSIONS_LIST_PATH,
  EXPRESSIONS_LIST_LIMIT,
  isExpressionKind,
  isExpressionLanguage,
  isExpressionStatus,
} from "./constants";
import type { ExpressionsListQuery, ExpressionsSearchParams } from "./types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function parseExpressionsListQuery(
  searchParams: ExpressionsSearchParams,
): ExpressionsListQuery {
  const kind = searchParams.kind ?? "";
  const status = searchParams.status ?? "";
  const language = searchParams.language ?? "";
  const parsedPage = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  return {
    page,
    search: (searchParams.search ?? "").trim(),
    kind: isExpressionKind(kind) ? kind : "",
    status: isExpressionStatus(status) ? status : "",
    language: isExpressionLanguage(language) ? language : "",
    theme: (searchParams.theme ?? "").trim(),
    region: (searchParams.region ?? "").trim(),
  };
}

export function expressionsListHref(
  query: Omit<ExpressionsListQuery, "page"> & { page?: number },
): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.kind) params.set("kind", query.kind);
  if (query.status) params.set("status", query.status);
  if (query.language) params.set("language", query.language);
  if (query.theme) params.set("theme", query.theme);
  if (query.region) params.set("region", query.region);
  params.set("page", String(query.page && query.page >= 1 ? query.page : 1));
  return `${EXPRESSIONS_LIST_PATH}?${params.toString()}`;
}

export function expressionListLimit(): number {
  return EXPRESSIONS_LIST_LIMIT;
}
