"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  CreateWizard,
  DraftSaveStatus,
  type DraftRecoveryProps,
  type WizardClearDraftConfig,
  type WizardStep,
} from "@/features/shared/wizard";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import type { ExpressionRegionOption } from "../model/types";
import { createExpression } from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import { buildCreateExpressionPayload } from "../model/form";
import {
  EXPRESSIONS_LIST_PATH,
  expressionDetailHref,
} from "../model/constants";
import CreateExpressionProvider, { useCreateExpressionDraft } from "./context";
import DetailsStage from "./stages/DetailsStage";
import ThemesStage from "./stages/ThemesStage";
import TranslationsStage from "./stages/TranslationsStage";
import WordsStage from "./stages/WordsStage";
import ExamplesStage from "./stages/ExamplesStage";
import PreviewStage from "./stages/PreviewStage";
import {
  EXPRESSION_STAGE_ORDER,
  expressionStageHref,
  toExpressionStage,
  type ExpressionStage,
} from "./stage-nav";
import { stageHintKey, stageLabel, stageRowHintKey } from "./stage-meta";
import { stageState, type IssueStage } from "./stage-status";
import { useStageNavigation } from "./useStageNavigation";

const EXPRESSION_WIZARD_STAGES = EXPRESSION_STAGE_ORDER.filter(
  (item) => item !== "overview",
);

function CreateExpressionInner({ stage }: { stage?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);

  const requestedStage = toExpressionStage(stage);
  const activeStage: ExpressionStage =
    requestedStage === "overview" ? "details" : requestedStage;

  const {
    values,
    hydrated,
    pendingDraft,
    restoredDraft,
    storageError,
    lastSavedAt,
    issues,
    issueCounts,
    persistDraft,
    clearDraft,
    acceptPendingDraft,
    discardPendingDraft,
    dismissRestoredDraft,
    dismissStorageError,
    validateAll,
  } = useCreateExpressionDraft();
  const goNext = useStageNavigation(activeStage);

  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const steps: WizardStep<ExpressionStage>[] = EXPRESSION_WIZARD_STAGES.map(
    (item) => ({
      stage: item,
      label: stageLabel(t, item),
      description: t(stageRowHintKey(item), t(stageHintKey(item), "")),
      state: stageState(item, values),
      issueCount:
        item === "preview" ? issues.length : issueCounts[item as IssueStage],
    }),
  );

  const activeIndex = EXPRESSION_WIZARD_STAGES.indexOf(activeStage);
  const backHref =
    activeIndex <= 0
      ? EXPRESSIONS_LIST_PATH
      : expressionStageHref(EXPRESSION_WIZARD_STAGES[activeIndex - 1]);

  const handleBack = () => {
    persistDraft();
    router.push(backHref);
  };

  const handleClear = () => {
    clearDraft();
    toast.success(t("expressions.stages.cleared", "Draft cleared"));
    router.replace(expressionStageHref("overview"));
  };

  const handleSubmit = async () => {
    if (!validateAll()) {
      const message = t(
        "expressions.form.fixErrors",
        "Please fix the highlighted fields.",
      );
      setSubmitError(message);
      toast.error(message);
      return;
    }

    const token = tokenStorage.getAccessToken();
    setSaving(true);
    setSubmitError(null);
    try {
      const payload = buildCreateExpressionPayload(values);
      const created = await createExpression(
        {
          ...payload,
          // Theme assignment is gated by edit_expression_theme.
          themeIds: canEditThemes ? payload.themeIds : [],
        },
        token,
      );
      toast.success(t("expressions.form.createSuccess", "Expression created."));
      clearDraft();
      router.push(
        created?.id ? expressionDetailHref(created.id) : EXPRESSIONS_LIST_PATH,
      );
      router.refresh();
    } catch (error) {
      const message = getExpressionsErrorMessage(
        error,
        t(
          "expressions.form.createFailed",
          "Couldn't create expression. Please try again.",
        ),
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const recovery: DraftRecoveryProps = {
    hasPendingDraft: Boolean(pendingDraft),
    pendingSource: pendingDraft?.source,
    pendingUpdatedAt: pendingDraft?.updatedAt ?? null,
    restoredDraft,
    storageError,
    onRestore: acceptPendingDraft,
    onDiscard: discardPendingDraft,
    onDismissRestored: dismissRestoredDraft,
    onDismissStorageError: dismissStorageError,
  };

  const clearDraftConfig: WizardClearDraftConfig = {
    title: t("expressions.stages.clearTitle", "Clear this draft?"),
    body: t(
      "expressions.stages.clearBody",
      "Everything you have typed in this wizard will be removed, including themes, translations, words and examples. This cannot be undone.",
    ),
    confirmLabel: t("expressions.stages.clear", "Clear draft"),
    triggerLabel: t("expressions.stages.clear", "Clear draft"),
    cancelLabel: t("common.cancel", "Cancel"),
    onConfirm: handleClear,
  };

  const isPreview = activeStage === "preview";
  const primaryLabel = isPreview
    ? saving
      ? t("common.saving", "Saving...")
      : t("expressions.form.createButton", "Create expression")
    : t("common.wizard.saveAndNext", "Save & next");

  return (
    <CreateWizard
      steps={steps}
      activeStage={activeStage}
      stepHref={expressionStageHref}
      navLabel={t(
        "expressions.stages.navigatorLabel",
        "Create expression sections",
      )}
      heading={stageLabel(t, activeStage)}
      hint={t(stageHintKey(activeStage), "")}
      errorMessage={submitError}
      onDismissError={() => setSubmitError(null)}
      recovery={recovery}
      clearDraft={clearDraftConfig}
      onBack={handleBack}
      backLabel={t("common.back", "Back")}
      onPrimary={isPreview ? handleSubmit : goNext}
      primaryLabel={primaryLabel}
      primaryBusy={saving}
      hydrated={hydrated}
      saveStatus={
        <DraftSaveStatus hydrated={hydrated} lastSavedAt={lastSavedAt} />
      }
    >
      <DetailsStage stage={activeStage} />
      <ThemesStage stage={activeStage} />
      <TranslationsStage stage={activeStage} />
      <WordsStage stage={activeStage} />
      <ExamplesStage stage={activeStage} />
      <PreviewStage stage={activeStage} />
    </CreateWizard>
  );
}

const CreateExpressionFeature = ({
  stage,
  themes,
  themesLoadError = null,
  regions,
  regionsLoadError = null,
}: {
  stage?: string;
  themes: ExpressionTheme[];
  themesLoadError?: string | null;
  regions: ExpressionRegionOption[];
  regionsLoadError?: string | null;
}) => {
  return (
    <CreateExpressionProvider
      themes={themes}
      themesLoadError={themesLoadError}
      regions={regions}
      regionsLoadError={regionsLoadError}
    >
      <CreateExpressionInner stage={stage} />
    </CreateExpressionProvider>
  );
};

export default CreateExpressionFeature;
