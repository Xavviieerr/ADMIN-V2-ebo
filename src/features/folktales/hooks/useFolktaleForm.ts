"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useDurableDraft } from "@/features/shared/drafts/use-durable-draft";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { createFolktale, updateFolktale } from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";
import { folktaleDetailHref } from "../model/constants";
import {
  buildFolktaleCreatePayload,
  buildFolktaleUpdatePayload,
  coreDraftFromDetail,
  emptyCharacterDraft,
  emptyCoreDraft,
  emptyGlossaryDraft,
  emptyIllustrationDraft,
  hasPayloadKeys,
  type CharacterDraft,
  type FolktaleCoreDraft,
  type GlossaryDraft,
  type IllustrationDraft,
} from "../model/payload";
import type { FolktaleDetail } from "../model/types";
import {
  FOLKTALE_VALIDATION_EN,
  findAnchorIssues,
  hasAnchorIssues,
  removeIllustrationAnchor,
  validateCharacter,
  validateFolktaleCore,
  validateFolktaleIdentity,
  validateFolktaleMedia,
  validateGlossaryTerm,
  validateIllustration,
  validateStoryBody,
  type AnchorIssues,
  type FolktaleCoreErrors,
} from "../model/validation";
import {
  collectStageIssues,
  isCharacterDraftTouched,
  isGlossaryDraftTouched,
  isIllustrationDraftTouched,
  type IssueStage,
} from "../create/stage-status";
import {
  FOLKTALE_DRAFT_MODULE,
  isFolktaleDraftEmpty,
  normalizeFolktaleDraft,
  type FolktaleDraftData,
} from "../create/draft";

function firstAnchorIssueKey(issues: AnchorIssues): string | undefined {
  if (issues.invalid.length > 0) return "folktales.validation.anchorInvalid";
  if (issues.duplicates.length > 0) return "folktales.validation.anchorDuplicate";
  if (issues.missingInIllustrations.length > 0)
    return "folktales.validation.anchorMissingInIllustrations";
  if (issues.missingInBody.length > 0)
    return "folktales.validation.anchorMissingInBody";
  return undefined;
}

function storyIssueKey(
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
): string | undefined {
  const bodyError = validateStoryBody(core.body);
  if (bodyError) return bodyError;
  const issues = findAnchorIssues(
    core.body,
    illustrations
      .filter(isIllustrationDraftTouched)
      .map((item) => item.anchorKey),
  );
  return hasAnchorIssues(issues) ? firstAnchorIssueKey(issues) : undefined;
}

/** Points the preview screen at the section an API validation error came from. */
function stageForApiError(message: string): IssueStage | null {
  const value = message.toLowerCase();
  if (/glossary|linkedword/.test(value)) return "glossary";
  if (/anchor|illustration|marker/.test(value)) return "story";
  if (/character/.test(value)) return "characters";
  if (/audio|duration|cover|image/.test(value)) return "media";
  if (/title|summary|type|collectedyear/.test(value)) return "details";
  return null;
}

export type FolktaleFormErrors = {
  core: FolktaleCoreErrors;
  body?: string;
  illustrations: Record<string, string>;
  characters: Record<string, string>;
  glossary: Record<string, string>;
  form: string;
};

const EMPTY_ERRORS: FolktaleFormErrors = {
  core: {},
  illustrations: {},
  characters: {},
  glossary: {},
  form: "",
};

function validateDraft(
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): FolktaleFormErrors {
  const coreErrors = validateFolktaleCore(core);
  const bodyError = storyIssueKey(core, illustrations);

  const illustrationErrors: Record<string, string> = {};
  illustrations.forEach((item) => {
    if (!isIllustrationDraftTouched(item)) return;
    const error = validateIllustration(item);
    if (error) illustrationErrors[item.key] = error;
  });

  const characterErrors: Record<string, string> = {};
  characters.forEach((item) => {
    if (!isCharacterDraftTouched(item)) return;
    const error = validateCharacter(item.name, item.role);
    if (error) characterErrors[item.key] = error;
  });

  const glossaryErrors: Record<string, string> = {};
  glossary.forEach((item) => {
    if (!isGlossaryDraftTouched(item)) return;
    const error = validateGlossaryTerm(item);
    if (error) glossaryErrors[item.key] = error;
  });

  return {
    core: coreErrors,
    body: bodyError,
    illustrations: illustrationErrors,
    characters: characterErrors,
    glossary: glossaryErrors,
    form: "",
  };
}

function firstErrorKey(errors: FolktaleFormErrors): string {
  const coreOrder: (keyof FolktaleCoreErrors)[] = [
    "title",
    "type",
    "summary",
    "collectedYear",
    "audioUrl",
    "audioDurationSeconds",
  ];
  for (const key of coreOrder) {
    const message = errors.core[key];
    if (message) return message;
  }
  if (errors.body) return errors.body;

  for (const group of [
    errors.illustrations,
    errors.characters,
    errors.glossary,
  ]) {
    const message = Object.values(group).find(Boolean);
    if (message) return message;
  }
  return errors.form;
}

/** Create-screen state, validation and POST orchestration. */
export function useCreateFolktaleForm() {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [core, setCore] = useState<FolktaleCoreDraft>(emptyCoreDraft);
  const [illustrations, setIllustrations] = useState<IllustrationDraft[]>([]);
  const [characters, setCharacters] = useState<CharacterDraft[]>([]);
  const [glossary, setGlossary] = useState<GlossaryDraft[]>([]);
  const [errors, setErrors] = useState<FolktaleFormErrors>(EMPTY_ERRORS);
  const [formError, setFormError] = useState("");
  const [formErrorStage, setFormErrorStage] = useState<IssueStage | null>(null);
  const [saving, setSaving] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const draftValues = useMemo<FolktaleDraftData>(
    () => ({ core, illustrations, characters, glossary }),
    [core, illustrations, characters, glossary],
  );

  const applyDraft = useCallback((draft: FolktaleDraftData) => {
    setCore(draft.core);
    setIllustrations(draft.illustrations);
    setCharacters(draft.characters);
    setGlossary(draft.glossary);
    setErrors(EMPTY_ERRORS);
    setFormError("");
    setFormErrorStage(null);
  }, []);

  const durable = useDurableDraft<FolktaleDraftData>({
    moduleName: FOLKTALE_DRAFT_MODULE,
    normalize: normalizeFolktaleDraft,
    values: draftValues,
    isEmpty: isFolktaleDraftEmpty,
    applyDraft,
  });

  const translate = (key: string) => t(key, FOLKTALE_VALIDATION_EN[key] ?? key);

  const patchCore = (patch: Partial<FolktaleCoreDraft>) => {
    setCore((current) => ({ ...current, ...patch }));
    setFormError("");
    setFormErrorStage(null);
    setErrors((current) => {
      const nextCore = { ...current.core };
      (Object.keys(patch) as (keyof FolktaleCoreDraft)[]).forEach((key) => {
        if (key in nextCore) delete nextCore[key as keyof FolktaleCoreErrors];
      });
      return { ...current, core: nextCore };
    });
  };

  const validateDetails = () => {
    const next = validateFolktaleIdentity(core);
    setErrors((current) => ({ ...current, core: next }));
    const first = firstErrorKey({
      ...EMPTY_ERRORS,
      core: next,
    });
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const validateMedia = () => {
    const next = validateFolktaleMedia(core);
    setErrors((current) => ({
      ...current,
      core: {
        ...current.core,
        audioUrl: next.audioUrl,
        audioDurationSeconds: next.audioDurationSeconds,
      },
    }));
    const first = firstErrorKey({
      ...EMPTY_ERRORS,
      core: next,
    });
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const validateStory = () => {
    const body = storyIssueKey(core, illustrations);
    setErrors((current) => ({ ...current, body }));
    if (body) {
      const message = translate(body);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const validateIllustrations = () => {
    const next: Record<string, string> = {};
    illustrations.forEach((item) => {
      if (!isIllustrationDraftTouched(item)) return;
      const error = validateIllustration(item);
      if (error) next[item.key] = error;
    });
    setErrors((current) => ({ ...current, illustrations: next }));
    const first = Object.values(next).find(Boolean);
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const validateCharacters = () => {
    const next: Record<string, string> = {};
    characters.forEach((item) => {
      if (!isCharacterDraftTouched(item)) return;
      const error = validateCharacter(item.name, item.role);
      if (error) next[item.key] = error;
    });
    setErrors((current) => ({ ...current, characters: next }));
    const first = Object.values(next).find(Boolean);
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const validateGlossary = () => {
    const next: Record<string, string> = {};
    glossary.forEach((item) => {
      if (!isGlossaryDraftTouched(item)) return;
      const error = validateGlossaryTerm(item);
      if (error) next[item.key] = error;
    });
    setErrors((current) => ({ ...current, glossary: next }));
    const first = Object.values(next).find(Boolean);
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  const resetDraft = () => {
    durable.clearDraft();
    setCore(emptyCoreDraft());
    setIllustrations([]);
    setCharacters([]);
    setGlossary([]);
    setErrors(EMPTY_ERRORS);
    setFormError("");
    setFormErrorStage(null);
  };

  const addIllustration = () =>
    setIllustrations((current) => [...current, emptyIllustrationDraft()]);
  const patchIllustration = (key: string, patch: Partial<IllustrationDraft>) =>
    setIllustrations((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  /** Removing artwork also removes its marker so the story stays submit-ready. */
  const removeIllustration = (key: string) => {
    const target = illustrations.find((item) => item.key === key);
    if (target?.anchorKey) {
      setCore((current) => ({
        ...current,
        body: removeIllustrationAnchor(current.body, target.anchorKey),
      }));
    }
    setIllustrations((current) => current.filter((item) => item.key !== key));
  };

  const addCharacter = () =>
    setCharacters((current) => [...current, emptyCharacterDraft()]);
  const patchCharacter = (key: string, patch: Partial<CharacterDraft>) =>
    setCharacters((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  const removeCharacter = (key: string) =>
    setCharacters((current) => current.filter((item) => item.key !== key));

  const addGlossary = () =>
    setGlossary((current) => [...current, emptyGlossaryDraft()]);
  const patchGlossary = (key: string, patch: Partial<GlossaryDraft>) =>
    setGlossary((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  const removeGlossary = (key: string) =>
    setGlossary((current) => current.filter((item) => item.key !== key));

  const submit = async () => {
    setFormError("");
    const next = validateDraft(core, illustrations, characters, glossary);
    setErrors(next);
    const first = firstErrorKey(next);

    if (first) {
      const message = translate(first);
      const issues = collectStageIssues(
        core,
        illustrations,
        characters,
        glossary,
      );
      setFormErrorStage(issues[0]?.stage ?? null);
      setFormError(message);
      toast.error(message);
      return null;
    }

    setSaving(true);
    try {
      const created = await createFolktale(
        buildFolktaleCreatePayload(core, illustrations, characters, glossary),
        tokenStorage.getAccessToken(),
      );
      setFormErrorStage(null);
      setRedirecting(true);
      durable.clearDraft();
      toast.success(
        t("folktales.form.createdSuccess", "Folktale created as a draft"),
      );
      router.replace(folktaleDetailHref(created.id));
      return created;
    } catch (error) {
      const message = getFolktalesErrorMessage(
        error,
        t("folktales.form.createFailed", "Failed to create folktale"),
      );
      setFormErrorStage(stageForApiError(message));
      setFormError(message);
      toast.error(message);
      return null;
    } finally {
      setSaving(false);
    }
  };

  return {
    hydrated: durable.hydrated,
    pendingDraft: durable.pendingDraft,
    restoredDraft: durable.restoredDraft,
    storageError: durable.storageError,
    lastSavedAt: durable.lastSavedAt,
    persistDraft: durable.persistDraft,
    acceptPendingDraft: durable.acceptPendingDraft,
    discardPendingDraft: durable.discardPendingDraft,
    dismissRestoredDraft: durable.dismissRestoredDraft,
    dismissStorageError: durable.dismissStorageError,
    core,
    illustrations,
    characters,
    glossary,
    errors,
    formError,
    formErrorStage,
    saving,
    redirecting,
    patchCore,
    validateDetails,
    validateStory,
    validateMedia,
    validateIllustrations,
    validateCharacters,
    validateGlossary,
    resetDraft,
    clearDraft: resetDraft,
    addIllustration,
    patchIllustration,
    removeIllustration,
    addCharacter,
    patchCharacter,
    removeCharacter,
    addGlossary,
    patchGlossary,
    removeGlossary,
    submit,
    clearFormError: () => {
      setFormError("");
      setFormErrorStage(null);
    },
  };
}

export type CreateFolktaleFormController = ReturnType<
  typeof useCreateFolktaleForm
>;

/** Edit-screen core-field state: dirty diff + PATCH only changed keys. */
export function useEditFolktaleForm(initial: FolktaleDetail) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();

  const [core, setCore] = useState<FolktaleCoreDraft>(() =>
    coreDraftFromDetail(initial),
  );
  const [baseline, setBaseline] = useState<FolktaleCoreDraft>(() =>
    coreDraftFromDetail(initial),
  );
  const [errors, setErrors] = useState<FolktaleCoreErrors>({});
  const [bodyError, setBodyError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const translate = (key: string) => t(key, FOLKTALE_VALIDATION_EN[key] ?? key);
  const payload = buildFolktaleUpdatePayload(baseline, core);
  const dirty = hasPayloadKeys(payload);

  const patchCore = (patch: Partial<FolktaleCoreDraft>) => {
    setCore((current) => ({ ...current, ...patch }));
    setFormError("");
    setBodyError("");
    setErrors((current) => {
      const next = { ...current };
      (Object.keys(patch) as (keyof FolktaleCoreDraft)[]).forEach((key) => {
        if (key in next) delete next[key as keyof FolktaleCoreErrors];
      });
      return next;
    });
  };

  const save = async () => {
    setFormError("");
    const nextErrors = validateFolktaleCore(core);
    setErrors(nextErrors);

    const body = validateStoryBody(core.body) ?? "";
    setBodyError(body);

    const firstKey = firstErrorKey({
      ...EMPTY_ERRORS,
      core: nextErrors,
      body: body || undefined,
    });
    if (firstKey) {
      const message = translate(firstKey);
      setFormError(message);
      toast.error(message);
      return;
    }

    if (!dirty) {
      toast.info(t("folktales.form.noChanges", "No changes to save"));
      return;
    }

    setSaving(true);
    try {
      const updated = await updateFolktale(
        initial.id,
        payload,
        tokenStorage.getAccessToken(),
      );
      const next = coreDraftFromDetail(updated);
      setCore(next);
      setBaseline(next);
      toast.success(t("folktales.form.updatedSuccess", "Changes saved successfully"));
      router.replace(withOrigin(folktaleDetailHref(initial.id), origin));
    } catch (error) {
      const message = getFolktalesErrorMessage(
        error,
        t("folktales.form.updateFailed", "Failed to save changes"),
      );
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return {
    core,
    errors,
    bodyError,
    formError,
    saving,
    dirty,
    patchCore,
    save,
    clearFormError: () => setFormError(""),
  };
}

export type EditFolktaleFormController = ReturnType<
  typeof useEditFolktaleForm
>;
