"use client";

import React, { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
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
import { CUSTOMS_LIST_PATH } from "../model/constants";
import AddCustomProvider, { useAddCustomDraft } from "./context";
import { CUSTOM_DRAFT_MODULE } from "./draft";
import BasicDetailsStage from "./basic-details-stage";
import MediaStage from "./media-stage";
import SectionsStage from "./sections-stage";
import PreviewCustom from "./preview-custom";
import {
  CUSTOM_STAGE_ORDER,
  customStageHref,
  toCustomStage,
  type CustomStage,
} from "./stage-nav";
import {
  collectCustomIssues,
  customIssuesByStage,
  hasStageInput,
  isStageReady,
  type CustomIssueStage,
} from "./stage-status";

const CUSTOM_WIZARD_STAGES = CUSTOM_STAGE_ORDER.filter(
  (item): item is Exclude<CustomStage, "overview"> => item !== "overview",
);

type CustomWizardStage = Exclude<CustomStage, "overview">;

const OPTIONAL_CUSTOM_STAGES: ReadonlySet<CustomWizardStage> = new Set([
  "media",
]);

const STAGE_LABEL_FALLBACKS: Record<CustomWizardStage, string> = {
  basicDetails: "Basic Details",
  media: "Media & Metadata",
  sections: "Sections & Entries",
  preview: "Preview",
};

const STAGE_HINT_FALLBACKS: Record<CustomWizardStage, string> = {
  basicDetails: "Core details that identify this custom.",
  media:
    "Add a cover image, gallery images and tags. Every field here is optional.",
  sections:
    "Break this custom into clear sections. Each section needs a title and overview; entries are optional and can include photos.",
  preview:
    "Review everything below. Creating the custom sends the details, sections, and entries in one request.",
};

const STAGE_ROW_HINT_FALLBACKS: Record<CustomWizardStage, string> = {
  basicDetails: "Title, category, descriptions and practice details",
  media: "Cover image, gallery images and tags",
  sections: "Sections, overviews, entries and entry photos",
  preview: "Review everything before creating the custom",
};

function stageLabel(
  t: (key: string, fallback?: string) => string,
  stage: CustomWizardStage,
): string {
  return t(`customs.stages.${stage}`, STAGE_LABEL_FALLBACKS[stage]);
}

function CreateCustomWizard({ stage }: { stage?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const requested = toCustomStage(stage);
  const requestedWizardStage: CustomWizardStage =
    requested === "overview" ? "basicDetails" : requested;

  const {
    core,
    sections,
    hydrated,
    pendingDraft,
    restoredDraft,
    storageError,
    lastSavedAt,
    formError,
    saving,
    redirecting,
    persistDraft,
    clearDraft,
    acceptPendingDraft,
    discardPendingDraft,
    dismissRestoredDraft,
    dismissStorageError,
    validateBasic,
    validateSections,
    submit,
    clearFormError,
  } = useAddCustomDraft();

  const issues = collectCustomIssues(core, sections);
  const counts = customIssuesByStage(issues);
  const isStageValid = useCallback(
    (item: CustomWizardStage) => isStageReady(item, core, sections),
    [core, sections],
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
    stages: CUSTOM_WIZARD_STAGES,
    moduleName: CUSTOM_DRAFT_MODULE,
    hydrated,
    hasPendingDraft: Boolean(pendingDraft),
  });
  const wizardHydrated = hydrated && progressHydrated;
  const isStageComplete = useCallback(
    (item: CustomWizardStage) =>
      passedStages.has(item) && isStageValid(item),
    [isStageValid, passedStages],
  );
  const stageAccess = getSequentialStageAccess(
    CUSTOM_WIZARD_STAGES,
    isStageComplete,
  );
  const activeStage = wizardHydrated
    ? stageAccess.resolve(requestedWizardStage)
    : requestedWizardStage;

  useEffect(() => {
    if (redirecting || !wizardHydrated || activeStage === requestedWizardStage)
      return;
    router.replace(customStageHref(activeStage));
  }, [activeStage, redirecting, requestedWizardStage, router, wizardHydrated]);

  const steps: WizardStep<CustomWizardStage>[] = CUSTOM_WIZARD_STAGES.map(
    (item) => ({
      stage: item,
      label: stageLabel(t, item),
      description: t(
        `customs.stages.${item}RowHint`,
        STAGE_ROW_HINT_FALLBACKS[item],
      ),
      state: getStagePresentationState({
        valid: isStageValid(item),
        passed: passedStages.has(item),
        hasInput: hasStageInput(item, core, sections),
        active: item === activeStage,
        attempted: attemptedStages.has(item),
        preview: item === "preview",
      }),
      issueCount:
        item === "preview" ? issues.length : counts[item as CustomIssueStage],
      locked: wizardHydrated && stageAccess.isLocked(item),
    }),
  );

  const activeIndex = CUSTOM_WIZARD_STAGES.indexOf(activeStage);
  const backHref =
    activeIndex <= 0
      ? CUSTOMS_LIST_PATH
      : customStageHref(CUSTOM_WIZARD_STAGES[activeIndex - 1]);

  const handleBack = () => {
    persistDraft();
    router.push(backHref);
  };

  const handleClear = () => {
    clearDraft();
    resetProgress();
    toast.success(t("customs.stages.cleared", "Draft cleared"));
    router.replace(customStageHref("overview"));
  };

  const handlePrimary = () => {
    if (activeStage === "preview") {
      if (!isStageValid("preview")) markStageFailed("preview");
      void submit();
      return;
    }

    let valid = true;
    if (activeStage === "basicDetails") valid = validateBasic();
    else if (activeStage === "sections") valid = validateSections();

    if (!valid) {
      markStageFailed(activeStage);
      return;
    }

    markStagePassed(activeStage);
    persistDraft();
    const next = CUSTOM_WIZARD_STAGES[activeIndex + 1];
    if (next) router.push(customStageHref(next));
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
    title: t("customs.stages.clearTitle", "Clear draft"),
    body: t(
      "customs.stages.clearBody",
      "Are you sure you want to clear everything you entered? This cannot be undone.",
    ),
    confirmLabel: t("customs.stages.clear", "Clear draft"),
    triggerLabel: t("customs.stages.clear", "Clear draft"),
    cancelLabel: t("common.cancel", "Cancel"),
    onConfirm: handleClear,
  };

  const isPreview = activeStage === "preview";
  const isOptionalStage = OPTIONAL_CUSTOM_STAGES.has(activeStage);
  const primaryLabel = isPreview
    ? saving
      ? t("common.saving", "Saving...")
      : t("customs.form.create", "Create Custom")
    : t("common.wizard.saveAndNext", "Save & next");

  return (
    <CreateWizard
      steps={steps}
      activeStage={activeStage}
      stepHref={customStageHref}
      navLabel={t("customs.stages.navigatorLabel", "Create custom sections")}
      heading={stageLabel(t, activeStage)}
      optional={isOptionalStage}
      hint={t(
        `customs.stages.${activeStage}Hint`,
        STAGE_HINT_FALLBACKS[activeStage],
      )}
      errorMessage={formError || null}
      onDismissError={clearFormError}
      recovery={recovery}
      clearDraft={clearDraftConfig}
      onBack={handleBack}
      backLabel={t("common.back", "Back")}
      onSkip={isOptionalStage ? handlePrimary : undefined}
      skipLabel={t("common.wizard.skip", "Skip")}
      onPrimary={handlePrimary}
      primaryLabel={primaryLabel}
      primaryBusy={saving}
      hydrated={wizardHydrated}
      saveStatus={
        <DraftSaveStatus hydrated={hydrated} lastSavedAt={lastSavedAt} />
      }
    >
      <BasicDetailsStage stage={activeStage} />
      <MediaStage stage={activeStage} />
      <SectionsStage stage={activeStage} />
      <PreviewCustom stage={activeStage} />
    </CreateWizard>
  );
}

const AddCustomFeature: React.FC<{ stage?: string }> = ({ stage }) => {
  return (
    <AddCustomProvider>
      <CreateCustomWizard stage={stage} />
    </AddCustomProvider>
  );
};

export default AddCustomFeature;
