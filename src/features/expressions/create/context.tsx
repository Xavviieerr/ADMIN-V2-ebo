"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { useExpressionFormState } from "../hooks/useExpressionFormState";
import { emptyExpressionFormValues, validateExpressionForm } from "../model/form";
import { scrollToExpressionError } from "../model/scroll-to-error";
import type {
  ExpressionFormErrors,
  ExpressionRegionOption,
} from "../model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import {
  clearExpressionDraft,
  loadExpressionDraft,
  saveExpressionDraft,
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
  restoredDraft: boolean;
  themes: ExpressionTheme[];
  themesLoadError: string | null;
  regions: ExpressionRegionOption[];
  regionsLoadError: string | null;
  values: ReturnType<typeof useExpressionFormState>["values"];
  errors: ExpressionFormErrors;
  handlers: ExpressionFieldHandlers;
  issues: ExpressionStageIssue[];
  issueCounts: Record<IssueStage, number>;
  validateStage: (stage: ExpressionStage) => boolean;
  validateAll: () => boolean;
  persistDraft: () => void;
  clearDraft: () => void;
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
  const [hydrated, setHydrated] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const skipNextSaveRef = useRef(false);

  useEffect(() => {
    const draft = loadExpressionDraft();
    if (draft) {
      replaceValues(
        canEditThemes ? draft : { ...draft, themeIds: [] },
      );
      setRestoredDraft(true);
    }
    setHydrated(true);
  }, [canEditThemes, replaceValues]);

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

  useEffect(() => {
    if (!hydrated) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      clearExpressionDraft();
      return;
    }
    saveExpressionDraft(values);
  }, [values, hydrated]);

  const persistDraft = useCallback(() => {
    saveExpressionDraft(values);
  }, [values]);

  const clearDraft = useCallback(() => {
    skipNextSaveRef.current = true;
    replaceValues(emptyExpressionFormValues());
    clearExpressionDraft();
    setRestoredDraft(false);
  }, [replaceValues]);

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
      hydrated,
      restoredDraft,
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
      persistDraft,
      clearDraft,
    }),
    [
      hydrated,
      restoredDraft,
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
      persistDraft,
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
