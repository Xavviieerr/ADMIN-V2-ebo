"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import {
  useDurableDraft,
  type DraftStorageError,
  type PendingDraft,
} from "@/features/shared/drafts/use-durable-draft";
import { useExpressionFormState } from "../hooks/useExpressionFormState";
import { emptyExpressionFormValues, validateExpressionForm } from "../model/form";
import { scrollToExpressionError } from "../model/scroll-to-error";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
  ExpressionRegionOption,
} from "../model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import {
  EXPRESSION_DRAFT_MODULE,
  isExpressionDraftEmpty,
  normalizeExpressionDraft,
} from "./draft";
import {
  collectExpressionIssues,
  errorsForStage,
  issuesByStage,
  type ExpressionStageIssue,
  type IssueStage,
} from "./stage-status";
import type { ExpressionStage } from "./stage-nav";
import type { ExpressionFieldHandlers } from "../components/fields/types";

type CreateExpressionDraftController = {
  hydrated: boolean;
  pendingDraft: PendingDraft<ExpressionFormValues> | null;
  restoredDraft: boolean;
  storageError: DraftStorageError | null;
  lastSavedAt: number | null;
  themes: ExpressionTheme[];
  themesLoadError: string | null;
  regions: ExpressionRegionOption[];
  regionsLoadError: string | null;
  values: ExpressionFormValues;
  errors: ExpressionFormErrors;
  handlers: ExpressionFieldHandlers;
  issues: ExpressionStageIssue[];
  issueCounts: Record<IssueStage, number>;
  validateStage: (stage: ExpressionStage) => boolean;
  validateAll: () => boolean;
  persistDraft: () => void;
  clearDraft: () => void;
  acceptPendingDraft: () => void;
  discardPendingDraft: () => void;
  dismissRestoredDraft: () => void;
  dismissStorageError: () => void;
};

const CreateExpressionDraftContext =
  createContext<CreateExpressionDraftController | null>(null);

export default function CreateExpressionProvider({
  themes,
  themesLoadError,
  regions,
  regionsLoadError,
  children,
}: {
  themes: ExpressionTheme[];
  themesLoadError: string | null;
  regions: ExpressionRegionOption[];
  regionsLoadError: string | null;
  children: React.ReactNode;
}) {
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const { values, errors, setErrors, replaceValues, handlers } =
    useExpressionFormState();

  const applyDraft = useCallback(
    (draft: ExpressionFormValues) => {
      replaceValues(canEditThemes ? draft : { ...draft, themeIds: [] });
    },
    [canEditThemes, replaceValues],
  );

  const durable = useDurableDraft<ExpressionFormValues>({
    moduleName: EXPRESSION_DRAFT_MODULE,
    normalize: normalizeExpressionDraft,
    values,
    isEmpty: isExpressionDraftEmpty,
    applyDraft,
  });

  const guardedHandlers = useMemo<ExpressionFieldHandlers>(
    () => ({
      ...handlers,
      toggleTheme: (themeId: string) => {
        if (!canEditThemes) return;
        handlers.toggleTheme(themeId);
      },
    }),
    [handlers, canEditThemes],
  );

  const clearStoredDraft = durable.clearDraft;
  const clearDraft = useCallback(() => {
    clearStoredDraft();
    replaceValues(emptyExpressionFormValues());
  }, [clearStoredDraft, replaceValues]);

  const validateStage = useCallback(
    (stage: ExpressionStage) => {
      const nextErrors = validateExpressionForm(values, "create");
      const scoped = errorsForStage(nextErrors, stage);
      setErrors(nextErrors);
      if (Object.keys(scoped).length === 0) return true;
      scrollToExpressionError(scoped);
      return false;
    },
    [values, setErrors],
  );

  const validateAll = useCallback(() => {
    const nextErrors = validateExpressionForm(values, "create");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) return true;
    scrollToExpressionError(nextErrors);
    return false;
  }, [values, setErrors]);

  const issues = useMemo(() => collectExpressionIssues(values), [values]);
  const issueCounts = useMemo(() => issuesByStage(issues), [issues]);

  const controller = useMemo<CreateExpressionDraftController>(
    () => ({
      hydrated: durable.hydrated,
      pendingDraft: durable.pendingDraft,
      restoredDraft: durable.restoredDraft,
      storageError: durable.storageError,
      lastSavedAt: durable.lastSavedAt,
      themes,
      themesLoadError,
      regions,
      regionsLoadError,
      values,
      errors,
      handlers: guardedHandlers,
      issues,
      issueCounts,
      validateStage,
      validateAll,
      persistDraft: durable.persistDraft,
      clearDraft,
      acceptPendingDraft: durable.acceptPendingDraft,
      discardPendingDraft: durable.discardPendingDraft,
      dismissRestoredDraft: durable.dismissRestoredDraft,
      dismissStorageError: durable.dismissStorageError,
    }),
    [
      durable.hydrated,
      durable.pendingDraft,
      durable.restoredDraft,
      durable.storageError,
      durable.lastSavedAt,
      durable.persistDraft,
      durable.acceptPendingDraft,
      durable.discardPendingDraft,
      durable.dismissRestoredDraft,
      durable.dismissStorageError,
      themes,
      themesLoadError,
      regions,
      regionsLoadError,
      values,
      errors,
      guardedHandlers,
      issues,
      issueCounts,
      validateStage,
      validateAll,
      clearDraft,
    ],
  );

  return (
    <CreateExpressionDraftContext.Provider value={controller}>
      {children}
    </CreateExpressionDraftContext.Provider>
  );
}

export function useCreateExpressionDraft(): CreateExpressionDraftController {
  const value = useContext(CreateExpressionDraftContext);
  if (!value) {
    throw new Error(
      "useCreateExpressionDraft must be used inside CreateExpressionProvider",
    );
  }
  return value;
}
