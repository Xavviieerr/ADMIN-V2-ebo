"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  EXPRESSION_STAGE_ORDER,
  expressionStageHref,
  type ExpressionStage,
} from "./stage-nav";
import { useCreateExpressionDraft } from "./context";

/** Validates the current stage, persists the draft, then advances one stage. */
export function useStageNavigation(stage: ExpressionStage): () => void {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { validateStage, persistDraft } = useCreateExpressionDraft();

  return () => {
    if (!validateStage(stage)) {
      toast.error(
        t(
          "expressions.form.fixErrors",
          "Please fix the highlighted fields.",
        ),
      );
      return;
    }
    persistDraft();
    const index = EXPRESSION_STAGE_ORDER.indexOf(stage);
    const next = EXPRESSION_STAGE_ORDER[index + 1] ?? "preview";
    router.push(expressionStageHref(next));
  };
}
