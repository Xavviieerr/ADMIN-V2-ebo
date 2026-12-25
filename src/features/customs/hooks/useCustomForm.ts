"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useDurableDraft } from "@/features/shared/drafts/use-durable-draft";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { createCustom, updateCustom } from "../api/customs";
import { CustomsApiError, getCustomsErrorMessage } from "../api/errors";
import { customDetailHref } from "../model/constants";
import {
  buildCustomCreatePayload,
  buildCustomUpdatePayload,
  coreDraftFromDetail,
  emptyCoreDraft,
  emptyEntryDraft,
  emptySectionDraft,
  hasPayloadKeys,
  type CustomCoreDraft,
  type CustomEntryDraft,
  type CustomSectionDraft,
} from "../model/payload";
import type { CustomDetail } from "../model/types";
import {
  CUSTOM_VALIDATION_EN,
  validateCustomCore,
  validateEntry,
  validateSectionTitle,
  type CustomCoreErrors,
} from "../model/validation";
import {
  CUSTOM_DRAFT_MODULE,
  isCustomDraftEmpty,
  normalizeCustomDraft,
  type CustomDraftData,
} from "../create/draft";

export type CustomSectionErrors = {
  title?: string;
  entries: Record<string, string>;
};

export type CustomFormErrors = {
  core: CustomCoreErrors;
  sections: Record<string, CustomSectionErrors>;
  form: string;
};

function emptyFormErrors(): CustomFormErrors {
  return { core: {}, sections: {}, form: "" };
}

function validateDraft(
  core: CustomCoreDraft,
  sections: CustomSectionDraft[],
): CustomFormErrors {
  const coreErrors = validateCustomCore(core);

  const sectionErrors: Record<string, CustomSectionErrors> = {};
  sections.forEach((section) => {
    const entryErrors: Record<string, string> = {};
    section.entries.forEach((entry) => {
      // A completely blank row is optional and never sent.
      if (!entry.title.trim() && !entry.content.trim()) return;
      const error = validateEntry(entry.title, entry.content);
      if (error) entryErrors[entry.key] = error;
    });

    const titleError = validateSectionTitle(section.title);
    if (titleError || Object.keys(entryErrors).length > 0) {
      sectionErrors[section.key] = {
        ...(titleError ? { title: titleError } : {}),
        entries: entryErrors,
      };
    }
  });

  const form = sections.length === 0 ? "customs.validation.sectionRequired" : "";
  return { core: coreErrors, sections: sectionErrors, form };
}

function firstSectionErrorKey(
  sections: Record<string, CustomSectionErrors>,
): string {
  for (const section of Object.values(sections)) {
    if (section.title) return section.title;
    const entry = Object.values(section.entries).find(Boolean);
    if (entry) return entry;
  }
  return "";
}

function firstErrorKey(errors: CustomFormErrors): string {
  if (errors.form) return errors.form;
  const core = [
    errors.core.title,
    errors.core.category,
    errors.core.shortDescription,
  ].filter((value): value is string => !!value);
  if (core.length > 0) return core[0];

  return firstSectionErrorKey(errors.sections);
}

/** Create-screen state, validation and POST orchestration. */
export function useCreateCustomForm() {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [core, setCore] = useState<CustomCoreDraft>(emptyCoreDraft);
  const [sections, setSections] = useState<CustomSectionDraft[]>([
    emptySectionDraft(),
  ]);
  const [errors, setErrors] = useState<CustomFormErrors>(emptyFormErrors);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const draftValues = useMemo<CustomDraftData>(
    () => ({ core, sections }),
    [core, sections],
  );

  const applyDraft = useCallback((draft: CustomDraftData) => {
    setCore(draft.core);
    setSections(draft.sections);
    setErrors(emptyFormErrors());
    setFormError("");
  }, []);

  const durable = useDurableDraft<CustomDraftData>({
    moduleName: CUSTOM_DRAFT_MODULE,
    normalize: normalizeCustomDraft,
    values: draftValues,
    isEmpty: isCustomDraftEmpty,
    applyDraft,
  });

  const translate = (key: string) => t(key, CUSTOM_VALIDATION_EN[key] ?? key);

  const patchCore = (patch: Partial<CustomCoreDraft>) => {
    setCore((current) => ({ ...current, ...patch }));
    setFormError("");
    setErrors((current) => {
      const nextCore = { ...current.core };
      (Object.keys(patch) as (keyof CustomCoreDraft)[]).forEach((key) => {
        if (key in nextCore) delete nextCore[key as keyof CustomCoreErrors];
      });
      return { ...current, core: nextCore };
    });
  };

  /** Validate only the Basic Details stage before navigating forward. */
  const validateBasic = () => {
    const nextCore = validateCustomCore(core);
    setErrors((current) => ({ ...current, core: nextCore }));
    const first = [
      nextCore.title,
      nextCore.category,
      nextCore.shortDescription,
    ].find(Boolean);
    if (first) {
      const message = translate(first);
      setFormError(message);
      toast.error(message);
      return false;
    }
    setFormError("");
    return true;
  };

  /** Validate sections/entries before opening Preview. */
  const validateSections = () => {
    const nextErrors = validateDraft(core, sections);
    setErrors(nextErrors);
    const first = nextErrors.form || firstSectionErrorKey(nextErrors.sections);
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
    setSections([emptySectionDraft()]);
    setErrors(emptyFormErrors());
    setFormError("");
  };

  const addSection = () =>
    setSections((current) => [...current, emptySectionDraft()]);

  const removeSection = (key: string) =>
    setSections((current) => current.filter((section) => section.key !== key));

  const patchSection = (key: string, patch: Partial<CustomSectionDraft>) => {
    setSections((current) =>
      current.map((section) =>
        section.key === key ? { ...section, ...patch } : section,
      ),
    );
    setFormError("");
  };

  const addEntry = (sectionKey: string) =>
    setSections((current) =>
      current.map((section) =>
        section.key === sectionKey
          ? { ...section, entries: [...section.entries, emptyEntryDraft()] }
          : section,
      ),
    );

  const patchEntry = (
    sectionKey: string,
    entryKey: string,
    patch: Partial<CustomEntryDraft>,
  ) => {
    setSections((current) =>
      current.map((section) =>
        section.key === sectionKey
          ? {
              ...section,
              entries: section.entries.map((entry) =>
                entry.key === entryKey ? { ...entry, ...patch } : entry,
              ),
            }
          : section,
      ),
    );
    setFormError("");
  };

  const removeEntry = (sectionKey: string, entryKey: string) =>
    setSections((current) =>
      current.map((section) =>
        section.key === sectionKey
          ? {
              ...section,
              entries: section.entries.filter((entry) => entry.key !== entryKey),
            }
          : section,
      ),
    );

  const submit = async () => {
    setFormError("");
    const nextErrors = validateDraft(core, sections);
    const firstKey = firstErrorKey(nextErrors);
    setErrors(nextErrors);

    if (firstKey) {
      const message = translate(firstKey);
      setFormError(message);
      toast.error(message);
      return null;
    }

    setSaving(true);
    try {
      const created = await createCustom(
        buildCustomCreatePayload(core, sections),
        tokenStorage.getAccessToken(),
      );
      setRedirecting(true);
      durable.clearDraft();
      toast.success(t("customs.form.createdSuccess", "Custom created successfully"));
      router.replace(customDetailHref(created.id));
      return created;
    } catch (error) {
      if (error instanceof CustomsApiError && error.isConflict) {
        setErrors((current) => ({
          ...current,
          core: { ...current.core, title: error.message },
        }));
        setFormError(error.message);
        toast.error(error.message);
      } else {
        const message = getCustomsErrorMessage(
          error,
          t("customs.form.createFailed", "Failed to create custom"),
        );
        setFormError(message);
        toast.error(message);
      }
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
    sections,
    errors,
    formError,
    saving,
    redirecting,
    patchCore,
    validateBasic,
    validateSections,
    resetDraft,
    clearDraft: resetDraft,
    addSection,
    removeSection,
    patchSection,
    addEntry,
    patchEntry,
    removeEntry,
    submit,
    clearFormError: () => setFormError(""),
  };
}

export type CreateCustomFormController = ReturnType<typeof useCreateCustomForm>;

/** Edit-screen core-field state: dirty diff + PATCH only changed keys. */
export function useEditCustomForm(initial: CustomDetail) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [core, setCore] = useState<CustomCoreDraft>(() => coreDraftFromDetail(initial));
  const [baseline, setBaseline] = useState<CustomCoreDraft>(() =>
    coreDraftFromDetail(initial),
  );
  const [errors, setErrors] = useState<CustomCoreErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const translate = (key: string) => t(key, CUSTOM_VALIDATION_EN[key] ?? key);
  const payload = buildCustomUpdatePayload(baseline, core);
  const dirty = hasPayloadKeys(payload);

  const patchCore = (patch: Partial<CustomCoreDraft>) => {
    setCore((current) => ({ ...current, ...patch }));
    setFormError("");
    setErrors((current) => {
      const next = { ...current };
      (Object.keys(patch) as (keyof CustomCoreDraft)[]).forEach((key) => {
        if (key in next) delete next[key as keyof CustomCoreErrors];
      });
      return next;
    });
  };

  const save = async () => {
    setFormError("");
    const nextErrors = validateCustomCore(core);
    setErrors(nextErrors);

    const firstKey = [
      nextErrors.title,
      nextErrors.category,
      nextErrors.shortDescription,
    ].find(Boolean);
    if (firstKey) {
      const message = translate(firstKey);
      setFormError(message);
      toast.error(message);
      return;
    }

    if (!dirty) {
      toast.info(t("customs.form.noChanges", "No changes to save"));
      return;
    }

    setSaving(true);
    try {
      const updated = await updateCustom(
        initial.id,
        payload,
        tokenStorage.getAccessToken(),
      );
      const next = coreDraftFromDetail(updated);
      setCore(next);
      setBaseline(next);
      toast.success(t("customs.form.updatedSuccess", "Changes saved successfully"));
    } catch (error) {
      if (error instanceof CustomsApiError && error.isConflict) {
        setErrors((current) => ({ ...current, title: error.message }));
        setFormError(error.message);
        toast.error(error.message);
      } else {
        const message = getCustomsErrorMessage(
          error,
          t("customs.form.updateFailed", "Failed to save changes"),
        );
        setFormError(message);
        toast.error(message);
      }
    } finally {
      setSaving(false);
    }
  };

  return {
    core,
    errors,
    formError,
    saving,
    dirty,
    patchCore,
    save,
    clearFormError: () => setFormError(""),
  };
}

export type EditCustomFormController = ReturnType<typeof useEditCustomForm>;
