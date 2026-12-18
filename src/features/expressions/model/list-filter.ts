import type { ExpressionListItem, ExpressionsPage } from "./types";

export type ExpressionLocalFilters = {
  theme: string;
  region: string;
};

/**
 * /admin/expressions/list ignores theme and region query params, so the list
 * applies those filters after hydrating the backend results.
 */
export function filterExpressionsLocally(
  items: ExpressionListItem[],
  filters: ExpressionLocalFilters,
): ExpressionListItem[] {
  const theme = filters.theme.trim();
  const region = filters.region.trim().toLowerCase();

  return items.filter((item) => {
    if (theme) {
      const matchesTheme = (item.themes ?? []).some(
        (itemTheme) => itemTheme.id === theme,
      );
      if (!matchesTheme) return false;
    }
    if (region) {
      const itemRegion = (item.region ?? "").trim().toLowerCase();
      if (itemRegion !== region) return false;
    }
    return true;
  });
}

export function paginateExpressionItems(
  items: ExpressionListItem[],
  page: number,
  limit: number,
): ExpressionsPage {
  const safeLimit = limit > 0 ? limit : 10;
  const safePage = page >= 1 ? page : 1;
  const total = items.length;
  const totalPages = total > 0 ? Math.ceil(total / safeLimit) : 0;
  const start = (safePage - 1) * safeLimit;
  const pageItems = items.slice(start, start + safeLimit);

  return {
    items: pageItems,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages,
    hasNext: safePage < totalPages,
    hasPrev: safePage > 1,
  };
}
