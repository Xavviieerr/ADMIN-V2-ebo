"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  CreateWizard,
  DraftSaveStatus,
  getSequentialStageAccess,
  getStagePresentationState,
  useSequentialStageProgress,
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
import {
  hasStageInput,
  isStageReady,
  type IssueStage,
} from "./stage-status";
import { EXPRESSION_DRAFT_MODULE } from "./draft";
import { useStageNavigation } from "./useStageNavigation";

type ExpressionWizardStage = Exclude<ExpressionStage, "overview">;

const EXPRESSION_WIZARD_STAGES: ExpressionWizardStage[] =
  EXPRESSION_STAGE_ORDER.filter(
    (item): item is ExpressionWizardStage => item !== "overview",
  );

const OPTIONAL_EXPRESSION_STAGES: ReadonlySet<ExpressionWizardStage> = new Set([
  "themes",
  "translations",
  "words",
  "examples",
]);

function CreateExpressionInner({ stage }: { stage?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);

  const requestedStage = toExpressionStage(stage);
  const requestedWizardStage: ExpressionWizardStage =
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

  const isStageValid = useCallback(
    (item: ExpressionWizardStage) => isStageReady(item, values),
    [values],
  );
  const {
    passedStages,
    attemptedStages,
    progressHydrated,
    markStagePassed,
    markStageFailed,
    reloadProgress,
    resetProgress,
  } = useSequentialStageProgress({
    stages: EXPRESSION_WIZARD_STAGES,
    moduleName: EXPRESSION_DRAFT_MODULE,
    hydrated,
    hasPendingDraft: Boolean(pendingDraft),
  });
  const wizardHydrated = hydrated && progressHydrated;
  const isStageComplete = useCallback(
    (item: ExpressionWizardStage) =>
      passedStages.has(item) && isStageValid(item),
    [isStageValid, passedStages],
  );
  const stageAccess = getSequentialStageAccess(
    EXPRESSION_WIZARD_STAGES,
    isStageComplete,
  );
  const activeStage = wizardHydrated
    ? stageAccess.resolve(requestedWizardStage)
    : requestedWizardStage;
  const goNext = useStageNavigation(activeStage, {
    onStagePassed: markStagePassed,
    onStageFailed: markStageFailed,
  });

  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (redirecting || !wizardHydrated || activeStage === requestedWizardStage)
      return;
    router.replace(expressionStageHref(activeStage));
  }, [activeStage, redirecting, requestedWizardStage, router, wizardHydrated]);

  const steps: WizardStep<ExpressionWizardStage>[] =
    EXPRESSION_WIZARD_STAGES.map((item) => ({
      stage: item,
      label: stageLabel(t, item),
      description: t(stageRowHintKey(item), t(stageHintKey(item), "")),
      state: getStagePresentationState({
        valid: isStageValid(item),
        passed: passedStages.has(item),
        hasInput: hasStageInput(item, values),
        active: item === activeStage,
        attempted: attemptedStages.has(item),
        preview: item === "preview",
      }),
      issueCount:
        item === "preview" ? issues.length : issueCounts[item as IssueStage],
      locked: wizardHydrated && stageAccess.isLocked(item),
    }));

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
    resetProgress();
    toast.success(t("expressions.stages.cleared", "Draft cleared"));
    router.replace(expressionStageHref("overview"));
  };

  const handleSubmit = async () => {
    if (!validateAll()) {
      markStageFailed("preview");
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
      setRedirecting(true);
      clearDraft();
      resetProgress();
      router.replace(
        created?.id ? expressionDetailHref(created.id) : EXPRESSIONS_LIST_PATH,
      );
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
    onRestore: () => {
      reloadProgress();
      acceptPendingDraft();
    },
    onDiscard: () => {
      if (pendingDraft?.source === "saved") resetProgress();
      discardPendingDraft();
    },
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
  const isOptionalStage = OPTIONAL_EXPRESSION_STAGES.has(activeStage);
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
      optional={isOptionalStage}
      hint={t(stageHintKey(activeStage), "")}
      errorMessage={submitError}
      onDismissError={() => setSubmitError(null)}
      recovery={recovery}
      clearDraft={clearDraftConfig}
      onBack={handleBack}
      backLabel={t("common.back", "Back")}
      onSkip={isOptionalStage ? goNext : undefined}
      skipLabel={t("common.wizard.skip", "Skip")}
      onPrimary={isPreview ? handleSubmit : goNext}
      primaryLabel={primaryLabel}
      primaryBusy={saving}
      hydrated={wizardHydrated}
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
