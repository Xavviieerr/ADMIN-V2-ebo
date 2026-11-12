"use client";

import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  addFolktaleCharacter,
  addFolktaleGlossaryTerm,
  addFolktaleIllustration,
  deleteFolktaleCharacter,
  deleteFolktaleGlossaryTerm,
  deleteFolktaleIllustration,
  updateFolktaleCharacter,
  updateFolktaleGlossaryTerm,
  updateFolktaleIllustration,
} from "../api/folktales";
import type {
  FolktaleCharacterInput,
  FolktaleCharacterUpdateInput,
  FolktaleGlossaryInput,
  FolktaleGlossaryUpdateInput,
  FolktaleIllustrationInput,
  FolktaleIllustrationUpdateInput,
} from "../model/types";

/**
 * Nested-content mutations for the detail page.
 *
 * Every success re-fetches `GET /folktales/admin/{id}` so the page always shows
 * the backend's authoritative ordering, IDs and timestamps. The admin endpoint
 * does not increment viewCount, so refreshing here is free.
 *
 * Character and glossary deletion are wired but intentionally not surfaced in
 * the UI yet: the backend currently returns 400 for character deletes and 500
 * for glossary deletes. Uncomment the delete buttons in `CharactersTab` and
 * `GlossaryTab` once those routes are fixed.
 */
export function useFolktaleSections(
  folktaleId: string,
  refresh: () => Promise<void>,
) {
  const token = () => tokenStorage.getAccessToken();

  const run = async <T,>(action: () => Promise<T>): Promise<T> => {
    const result = await action();
    // The mutation already succeeded. `refresh` surfaces its own error toast,
    // so a failed re-fetch must not be reported as a failed save.
    try {
      await refresh();
    } catch {
      // Ignore: the page keeps the last known good data.
    }
    return result;
  };

  return {
    addIllustration: (input: FolktaleIllustrationInput) =>
      run(() => addFolktaleIllustration(folktaleId, input, token())),
    updateIllustration: (
      illustrationId: string,
      input: FolktaleIllustrationUpdateInput,
    ) =>
      run(() =>
        updateFolktaleIllustration(folktaleId, illustrationId, input, token()),
      ),
    removeIllustration: (illustrationId: string) =>
      run(() => deleteFolktaleIllustration(folktaleId, illustrationId, token())),

    addCharacter: (input: FolktaleCharacterInput) =>
      run(() => addFolktaleCharacter(folktaleId, input, token())),
    updateCharacter: (
      characterId: string,
      input: FolktaleCharacterUpdateInput,
    ) => run(() => updateFolktaleCharacter(folktaleId, characterId, input, token())),
    /** Currently always fails on the backend; UI is commented out. */
    removeCharacter: (characterId: string) =>
      run(() => deleteFolktaleCharacter(folktaleId, characterId, token())),

    addGlossary: (input: FolktaleGlossaryInput) =>
      run(() => addFolktaleGlossaryTerm(folktaleId, input, token())),
    updateGlossary: (glossaryId: string, input: FolktaleGlossaryUpdateInput) =>
      run(() => updateFolktaleGlossaryTerm(folktaleId, glossaryId, input, token())),
    /** Currently always fails on the backend; UI is commented out. */
    removeGlossary: (glossaryId: string) =>
      run(() => deleteFolktaleGlossaryTerm(folktaleId, glossaryId, token())),
  };
}

export type FolktaleSectionsController = ReturnType<
  typeof useFolktaleSections
>;
