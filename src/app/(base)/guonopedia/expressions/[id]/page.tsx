import {
  ExpressionDetailFeature,
  ExpressionDetailLoadError,
} from "@/features/expressions";
import { fetchExpressionDetail } from "@/features/expressions/api/expressions";
import { resolveExpressionActorName } from "@/features/expressions/api/actors";
import {
  getExpressionActorId,
  getExpressionSubmitterId,
} from "@/features/expressions/model/actors";
import { ExpressionsApiError, getExpressionsErrorMessage } from "@/features/expressions/api/errors";
import { isUuid } from "@/features/expressions/model/list-query";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { NoAccessState, PermissionGate } from "@/features/shared";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";
import type { ExpressionRelation } from "@/features/expressions/model/types";
import { notFound } from "next/navigation";
import React from "react";

const SingleExpressionPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const token = await getServerAccessToken();
  try {
    const initial = await fetchExpressionDetail(id, token);

    const [submittedByName, approvedByName, rejectedByName] = await Promise.all([
      resolveExpressionActorName(getExpressionSubmitterId(initial)),
      resolveExpressionActorName(getExpressionActorId(initial.approvedBy)),
      resolveExpressionActorName(getExpressionActorId(initial.rejectedBy)),
    ]);

    const relations: ExpressionRelation[] = await Promise.all(
      (initial.relations ?? []).map(async (relation) => {
        if (relation.text) return relation;
        try {
          const related = await fetchExpressionDetail(
            relation.relatedExpressionId,
            token,
          );
          return {
            ...relation,
            text: related.text ?? relation.text,
            status: related.status ?? relation.status,
          };
        } catch {
          return relation;
        }
      }),
    );

    return (
      <PermissionGate
        permission={EXPRESSION_PERMISSIONS.view}
        fallback={
          <div className="h-full min-h-0 overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
            <NoAccessState />
          </div>
        }
      >
        <ExpressionDetailFeature
          initial={{ ...initial, relations }}
          submittedByName={submittedByName}
          approvedByName={approvedByName}
          rejectedByName={rejectedByName}
        />
      </PermissionGate>
    );
  } catch (error) {
    if (error instanceof ExpressionsApiError && error.isNotFound) notFound();
    return (
      <ExpressionDetailLoadError
        message={getExpressionsErrorMessage(error, "Failed to load this expression")}
      />
    );
  }
};

export default SingleExpressionPage;
