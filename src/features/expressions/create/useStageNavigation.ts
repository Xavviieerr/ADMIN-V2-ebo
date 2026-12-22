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
type ExpressionWizardStage = Exclude<ExpressionStage, "overview">;

export function useStageNavigation(
  stage: ExpressionWizardStage,
  options?: {
    onStagePassed?: (stage: ExpressionWizardStage) => void;
    onStageFailed?: (stage: ExpressionWizardStage) => void;
  },
): () => void {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { validateStage, persistDraft } = useCreateExpressionDraft();
  const onStagePassed = options?.onStagePassed;
  const onStageFailed = options?.onStageFailed;

  return () => {
    if (!validateStage(stage)) {
      onStageFailed?.(stage);
      toast.error(
        t(
          "expressions.form.fixErrors",
          "Please fix the highlighted fields.",
        ),
      );
      return;
    }
    onStagePassed?.(stage);
    persistDraft();
    const index = EXPRESSION_STAGE_ORDER.indexOf(stage);
    const next = EXPRESSION_STAGE_ORDER[index + 1] ?? "preview";
    router.push(expressionStageHref(next));
  };
}
