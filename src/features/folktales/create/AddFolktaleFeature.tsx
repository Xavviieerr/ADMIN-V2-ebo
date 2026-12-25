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
import { FOLKTALES_LIST_PATH } from "../model/constants";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import AddFolktaleProvider, { useAddFolktaleDraft } from "./context";
import { FOLKTALE_DRAFT_MODULE } from "./draft";
import DetailsStage from "./details-stage";
import StoryStage from "./story-stage";
import MediaStage from "./media-stage";
import IllustrationsStage from "./illustrations-stage";
import CharactersStage from "./characters-stage";
import GlossaryStage from "./glossary-stage";
import PreviewFolktale from "./preview-folktale";
import {
  FOLKTALE_STAGE_ORDER,
  folktaleStageHref,
  toFolktaleStage,
  type FolktaleStage,
} from "./stage-nav";
import {
  collectStageIssues,
  hasStageInput,
  isStageReady,
  issuesByStage,
} from "./stage-status";

const FOLKTALE_WIZARD_STAGES = FOLKTALE_STAGE_ORDER.filter(
  (item): item is Exclude<FolktaleStage, "overview"> => item !== "overview",
);

type FolktaleWizardStage = Exclude<FolktaleStage, "overview">;
type FolktaleIssueStage = Exclude<FolktaleStage, "overview" | "preview">;

const OPTIONAL_FOLKTALE_STAGES: ReadonlySet<FolktaleWizardStage> = new Set([
  "illustrations",
  "media",
  "characters",
  "glossary",
]);

const STAGE_LABEL_FALLBACKS: Record<FolktaleWizardStage, string> = {
  details: "Story identity",
  illustrations: "Illustrations",
  story: "The story",
  media: "Media & credits",
  characters: "Characters",
  glossary: "Glossary",
  preview: "Preview",
};

const STAGE_HINT_FALLBACKS: Record<FolktaleWizardStage, string> = {
  details:
    "Start with how the story is identified. You can change all of this later, including after approval.",
  illustrations:
    "Optional. Upload the artwork first; you will place each picture inside the story on the next step.",
  story:
    "Write the full tale, then place the illustrations you created in the previous step.",
  media:
    "Add a cover, tags and the people behind the story. Every field here is optional.",
  characters:
    "Optional. Introduce the people and animals who drive the plot. Name and role are required for each character you add.",
  glossary:
    "Optional. Explain local words and names so readers outside the community can follow the story.",
  preview:
    "Check everything below. Creating the folktale sends the details, story, illustrations, characters and glossary in one request and saves it as a draft.",
};

const STAGE_ROW_HINT_FALLBACKS: Record<FolktaleWizardStage, string> = {
  details: "Title, type, summary and where the story comes from",
  illustrations: "Artwork you will place inside the story",
  story: "Full body text, illustration placement and moral",
  media: "Cover, tags, storyteller and narrator",
  characters: "The cast, their roles and portraits",
  glossary: "Local words explained for readers",
  preview: "Review everything before creating the draft",
};

function stageLabel(
  t: (key: string, fallback?: string) => string,
  stage: FolktaleWizardStage,
): string {
  return t(`folktales.stages.${stage}`, STAGE_LABEL_FALLBACKS[stage]);
}

function CreateFolktaleWizard({
  stage,
  regions,
  regionsLoadError,
}: {
  stage?: string;
  regions: ProvinceOption[];
  regionsLoadError: string | null;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const requested = toFolktaleStage(stage);
  const requestedWizardStage: FolktaleWizardStage =
    requested === "overview" ? "details" : requested;

  const {
    core,
    illustrations,
    characters,
    glossary,
    hydrated,
    pendingDraft,
    restoredDraft,
    storageError,
    lastSavedAt,
    formError,
    formErrorStage,
    saving,
    redirecting,
    persistDraft,
    clearDraft,
    acceptPendingDraft,
    discardPendingDraft,
    dismissRestoredDraft,
    dismissStorageError,
    validateDetails,
    validateStory,
    validateMedia,
    validateIllustrations,
    validateCharacters,
    validateGlossary,
    submit,
    clearFormError,
  } = useAddFolktaleDraft();

  const issues = collectStageIssues(
    core,
    illustrations,
    characters,
    glossary,
  );
  const counts = issuesByStage(issues);
  const isStageValid = useCallback(
    (item: FolktaleWizardStage) =>
      isStageReady(item, core, illustrations, characters, glossary),
    [characters, core, glossary, illustrations],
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
    stages: FOLKTALE_WIZARD_STAGES,
    moduleName: FOLKTALE_DRAFT_MODULE,
    hydrated,
    hasPendingDraft: Boolean(pendingDraft),
  });
  const wizardHydrated = hydrated && progressHydrated;
  const isStageComplete = useCallback(
    (item: FolktaleWizardStage) =>
      passedStages.has(item) && isStageValid(item),
    [isStageValid, passedStages],
  );
  const stageAccess = getSequentialStageAccess(
    FOLKTALE_WIZARD_STAGES,
    isStageComplete,
  );
  const activeStage = wizardHydrated
    ? stageAccess.resolve(requestedWizardStage)
    : requestedWizardStage;

  useEffect(() => {
    if (redirecting || !wizardHydrated || activeStage === requestedWizardStage)
      return;
    router.replace(folktaleStageHref(activeStage));
  }, [activeStage, redirecting, requestedWizardStage, router, wizardHydrated]);

  const steps: WizardStep<FolktaleWizardStage>[] = FOLKTALE_WIZARD_STAGES.map(
    (item) => ({
      stage: item,
      label: stageLabel(t, item),
      description: t(
        `folktales.stages.${item}RowHint`,
        STAGE_ROW_HINT_FALLBACKS[item],
      ),
      state: getStagePresentationState({
        valid: isStageValid(item),
        passed: passedStages.has(item),
        hasInput: hasStageInput(
          item,
          core,
          illustrations,
          characters,
          glossary,
        ),
        active: item === activeStage,
        attempted: attemptedStages.has(item),
        preview: item === "preview",
      }),
      issueCount:
        item === "preview"
          ? issues.length
          : counts[item as FolktaleIssueStage],
      locked: wizardHydrated && stageAccess.isLocked(item),
    }),
  );

  const activeIndex = FOLKTALE_WIZARD_STAGES.indexOf(activeStage);
  const backHref =
    activeIndex <= 0
      ? FOLKTALES_LIST_PATH
      : folktaleStageHref(FOLKTALE_WIZARD_STAGES[activeIndex - 1]);

  const handleBack = () => {
    persistDraft();
    router.push(backHref);
  };

  const handleClear = () => {
    clearDraft();
    resetProgress();
    toast.success(t("folktales.stages.cleared", "Draft cleared"));
    router.replace(folktaleStageHref("overview"));
  };

  const handlePrimary = () => {
    if (activeStage === "preview") {
      if (!isStageValid("preview")) markStageFailed("preview");
      void submit();
      return;
    }

    let valid = true;
    if (activeStage === "details") valid = validateDetails();
    else if (activeStage === "illustrations") valid = validateIllustrations();
    else if (activeStage === "story") valid = validateStory();
    else if (activeStage === "media") valid = validateMedia();
    else if (activeStage === "characters") valid = validateCharacters();
    else valid = validateGlossary();

    if (!valid) {
      markStageFailed(activeStage);
      return;
    }

    markStagePassed(activeStage);
    persistDraft();
    const next = FOLKTALE_WIZARD_STAGES[activeIndex + 1];
    if (next) router.push(folktaleStageHref(next));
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
    title: t("folktales.stages.clearTitle", "Clear this draft?"),
    body: t(
      "folktales.stages.clearBody",
      "Everything you have typed in this wizard will be removed, including illustrations, characters and glossary terms. This cannot be undone.",
    ),
    confirmLabel: t("folktales.stages.clear", "Clear draft"),
    triggerLabel: t("folktales.stages.clear", "Clear draft"),
    cancelLabel: t("common.cancel", "Cancel"),
    onConfirm: handleClear,
  };

  const isPreview = activeStage === "preview";
  const isOptionalStage = OPTIONAL_FOLKTALE_STAGES.has(activeStage);
  const primaryLabel = isPreview
    ? saving
      ? t("common.saving", "Saving...")
      : t("folktales.form.create", "Create draft")
    : t("common.wizard.saveAndNext", "Save & next");

  return (
    <CreateWizard
      steps={steps}
      activeStage={activeStage}
      stepHref={folktaleStageHref}
      navLabel={t(
        "folktales.stages.navigatorLabel",
        "Create folktale sections",
      )}
      heading={stageLabel(t, activeStage)}
      optional={isOptionalStage}
      hint={t(
        `folktales.stages.${activeStage}Hint`,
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
      {formError && formErrorStage && isPreview && (
        <div className="mb-4 flex justify-center">
          <button
            type="button"
            onClick={() => router.push(folktaleStageHref(formErrorStage))}
            className="secondary-btn text-sm"
          >
            {t("folktales.stages.goToStage", "Go to the section to fix")}
          </button>
        </div>
      )}
      <DetailsStage
        stage={activeStage}
        regions={regions}
        regionsLoadError={regionsLoadError}
      />
      <StoryStage stage={activeStage} />
      <MediaStage stage={activeStage} />
      <IllustrationsStage stage={activeStage} />
      <CharactersStage stage={activeStage} />
      <GlossaryStage stage={activeStage} />
      <PreviewFolktale stage={activeStage} />
    </CreateWizard>
  );
}

const AddFolktaleFeature: React.FC<{
  stage?: string;
  regions?: ProvinceOption[];
  regionsLoadError?: string | null;
}> = ({ stage, regions = [], regionsLoadError = null }) => {
  return (
    <AddFolktaleProvider>
      <CreateFolktaleWizard
        stage={stage}
        regions={regions}
        regionsLoadError={regionsLoadError}
      />
    </AddFolktaleProvider>
  );
};

export default AddFolktaleFeature;
