"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Link2, Loader, Plus, Trash2 } from "lucide-react";
import ModalLayout from "@/features/shared/modal-layout";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";
import { fetchExpressionDetail, removeRelatedExpression } from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import {
  RELATION_TYPE_LABEL_KEYS,
  expressionDetailHref,
  isRelationType,
} from "../model/constants";
import type { ExpressionDetail, ExpressionRelation } from "../model/types";
import { ExpressionStatusBadge } from "../components/ExpressionBadges";
import AddRelatedExpressionDialog from "./RelatedExpressionsDialogs";

const RelatedExpressionsSection = ({
  data,
  onUpdated,
}: {
  data: ExpressionDetail;
  onUpdated: (next: ExpressionDetail) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const origin = useOrigin();
  const canEditRelation = hasPermission(EXPRESSION_PERMISSIONS.edit);
  const [showAdd, setShowAdd] = useState(false);
  const [relationToRemove, setRelationToRemove] =
    useState<ExpressionRelation | null>(null);
  const [removing, setRemoving] = useState(false);

  const relations = data.relations ?? [];
  const existingRelatedIds = relations.map((relation) => relation.relatedExpressionId);

  const handleRemove = async () => {
    if (!relationToRemove) return;
    setRemoving(true);
    const token = tokenStorage.getAccessToken();
    try {
      await removeRelatedExpression(data.id, relationToRemove, token);
      try {
        const fresh = await fetchExpressionDetail(data.id, token);
        if (fresh?.id) {
          onUpdated(fresh);
        } else {
          onUpdated({
            ...data,
            relations: relations.filter(
              (relation) => relation.id !== relationToRemove.id,
            ),
          });
        }
      } catch {
        onUpdated({
          ...data,
          relations: relations.filter(
            (relation) => relation.id !== relationToRemove.id,
          ),
        });
      }
      toast.success(
        t("expressions.related.removeSuccess", "Related expression removed."),
      );
      setRelationToRemove(null);
    } catch (error) {
      toast.error(
        getExpressionsErrorMessage(
          error,
          t(
            "expressions.related.removeFailed",
            "Couldn't remove related expression. Please try again.",
          ),
        ),
      );
    } finally {
      setRemoving(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-medium">
          {t("expressions.detail.related", "Related expressions")}
        </h2>
        {canEditRelation && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} />
            {t("expressions.related.addButton", "Add relation")}
          </button>
        )}
      </div>

      {relations.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("expressions.detail.noRelated", "No related expressions yet.")}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {relations.map((relation) => {
            const label = relation.note || "—";
            const relationLabel = isRelationType(String(relation.relationType))
              ? t(
                  RELATION_TYPE_LABEL_KEYS[relation.relationType as keyof typeof RELATION_TYPE_LABEL_KEYS],
                  String(relation.relationType),
                )
              : String(relation.relationType || "—");
            return (
              <div
                key={relation.id}
                className="flex flex-col gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={withOrigin(
                        expressionDetailHref(relation.relatedExpressionId),
                        origin,
                      )}
                      className="inline-flex items-center gap-2 text-sm font-medium text-foreground-50 hover:underline"
                    >
                      <Link2 className="h-4 w-4 shrink-0" />
                      <span className="break-words">
                        {relation.text || relation.relatedExpressionId}
                      </span>
                    </Link>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-gray-300">
                      {relationLabel}
                    </span>
                    {relation.status && (
                      <ExpressionStatusBadge status={String(relation.status)} />
                    )}
                  </div>
                  <p className="text-sm text-gray-400 break-words">{label}</p>
                </div>
                {canEditRelation && (
                  <button
                    type="button"
                    onClick={() => setRelationToRemove(relation)}
                    className="secondary-btn flex shrink-0 items-center gap-2 self-start"
                  >
                    <Trash2 size={15} />
                    {t("expressions.related.removeButton", "Remove")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {canEditRelation && (
        <AddRelatedExpressionDialog
          show={showAdd}
          onClose={() => setShowAdd(false)}
          expressionId={data.id}
          existingRelations={existingRelatedIds}
          onUpdated={onUpdated}
        />
      )}

      {canEditRelation && relationToRemove && (
        <ModalLayout size="2xl">
          <div className="flex flex-col items-center w-full gap-6">
            <h1 className="font-medium md:text-2xl text-xl text-center">
              {t("expressions.related.removeTitle", "Remove related expression?")}
            </h1>
            <Trash2 size={52} className="text-gray-txt-50" />
            <p className="font-medium text-center max-md:text-sm">
              {t(
                "expressions.related.removeBody",
                "This link will be removed from both expressions.",
              )}
            </p>
            <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
              <button
                type="button"
                onClick={() => setRelationToRemove(null)}
                disabled={removing}
                className="secondary-btn w-full disabled:opacity-50"
              >
                {t("common.cancel", "Cancel")}
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={removing}
                className="primary-btn bg-base-red text-white w-full flex justify-center disabled:opacity-60"
              >
                {removing ? (
                  <Loader className="animate-spin" />
                ) : (
                  t("expressions.related.removeButton", "Remove")
                )}
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </section>
  );
};

export default RelatedExpressionsSection;
