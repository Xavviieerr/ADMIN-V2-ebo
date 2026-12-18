import React from "react";
import { CreateExpressionFeature } from "@/features/expressions";
import { fetchExpressionRegions } from "@/features/expressions/api/expressions";
import { getExpressionsErrorMessage } from "@/features/expressions/api/errors";
import { fetchExpressionThemes } from "@/features/expression-themes/api/themes";
import { getExpressionThemesErrorMessage } from "@/features/expression-themes/api/errors";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { NoAccessState, PermissionGate } from "@/features/shared";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";
import type { ExpressionRegionOption } from "@/features/expressions/model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";

function isMissingToken(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.message.startsWith("Missing access token")
  );
}

const AddExpressionPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) => {
  const query = await searchParams;
  const token = await getServerAccessToken();

  let themes: ExpressionTheme[] = [];
  let themesLoadError: string | null = null;
  try {
    themes = await fetchExpressionThemes(token);
  } catch (error) {
    if (isMissingToken(error)) throw error;
    themesLoadError = getExpressionThemesErrorMessage(
      error,
      "Failed to load expression themes",
    );
  }

  let regions: ExpressionRegionOption[] = [];
  let regionsLoadError: string | null = null;
  try {
    regions = await fetchExpressionRegions(token);
  } catch (error) {
    if (isMissingToken(error)) throw error;
    regionsLoadError = getExpressionsErrorMessage(
      error,
      "Failed to load regions",
    );
  }

  return (
    <PermissionGate
      permission={EXPRESSION_PERMISSIONS.create}
      fallback={
        <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
          <NoAccessState />
        </div>
      }
    >
      <CreateExpressionFeature
        stage={query.stage}
        themes={themes}
        themesLoadError={themesLoadError}
        regions={regions}
        regionsLoadError={regionsLoadError}
      />
    </PermissionGate>
  );
};

export default AddExpressionPage;
