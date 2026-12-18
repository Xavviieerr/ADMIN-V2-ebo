import { ExpressionThemesFeature } from "@/features/expression-themes";
import { fetchExpressionThemes } from "@/features/expression-themes/api/themes";
import { getExpressionThemesErrorMessage } from "@/features/expression-themes/api/errors";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { NoAccessState, PermissionGate } from "@/features/shared";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import React from "react";

const ExpressionThemesPage = async () => {
  const token = await getServerAccessToken();
  let themes: ExpressionTheme[] | null = null;
  let loadError: string | undefined;

  try {
    themes = await fetchExpressionThemes(token);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    loadError = getExpressionThemesErrorMessage(
      error,
      "Failed to load expression themes",
    );
  }

  return (
    <PermissionGate
      permission={EXPRESSION_THEME_PERMISSIONS.view}
      fallback={
        <div className="h-full min-h-0 overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
          <NoAccessState />
        </div>
      }
    >
      <ExpressionThemesFeature initialThemes={themes} loadError={loadError} />
    </PermissionGate>
  );
};

export default ExpressionThemesPage;
