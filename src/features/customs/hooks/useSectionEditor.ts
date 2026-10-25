"use client";

import { useState } from "react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  addCustomEntry,
  addCustomSection,
  deleteCustomEntry,
  deleteCustomSection,
  updateCustomEntry,
  updateCustomSection,
} from "../api/customs";
import type {
  CustomEntry,
  CustomEntryInput,
  CustomEntryUpdateInput,
  CustomSection,
  CustomSectionCreateInput,
  CustomSectionUpdateInput,
} from "../model/types";

function sortSections(sections: CustomSection[]): CustomSection[] {
  return [...sections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function sortEntries(entries: CustomEntry[]): CustomEntry[] {
  return [...entries].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/**
 * Persisted section/entry mutations for the detail Sections tab.
 *
 * Every helper updates local state from the API response instead of refetching
 * the custom — `GET /customs/{id}` increments viewCount. A failed mutation
 * throws to the row that triggered it, leaving earlier successful changes in
 * place.
 */
export function useSectionEditor(customId: string, initial: CustomSection[]) {
  const [sections, setSections] = useState<CustomSection[]>(() => sortSections(initial));

  const addSection = async (input: CustomSectionCreateInput): Promise<CustomSection> => {
    const created = await addCustomSection(
      customId,
      input,
      tokenStorage.getAccessToken(),
    );
    const section: CustomSection = { ...created, entries: [] };
    setSections((current) => sortSections([...current, section]));
    return section;
  };

  const updateSection = async (
    sectionId: string,
    input: CustomSectionUpdateInput,
  ): Promise<void> => {
    const updated = await updateCustomSection(
      customId,
      sectionId,
      input,
      tokenStorage.getAccessToken(),
    );
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              ...(updated ?? input),
              // PATCH /sections does not accept entries, and its response may
              // omit them. Never let a section edit erase locally added entries.
              entries: section.entries ?? [],
            }
          : section,
      ),
    );
  };

  const removeSection = async (sectionId: string): Promise<void> => {
    await deleteCustomSection(customId, sectionId, tokenStorage.getAccessToken());
    setSections((current) => current.filter((section) => section.id !== sectionId));
  };

  const addEntry = async (
    sectionId: string,
    input: CustomEntryInput,
  ): Promise<CustomEntry> => {
    const created = await addCustomEntry(
      customId,
      sectionId,
      input,
      tokenStorage.getAccessToken(),
    );
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              entries: sortEntries([...(section.entries ?? []), created]),
            }
          : section,
      ),
    );
    return created;
  };

  const updateEntry = async (
    sectionId: string,
    entryId: string,
    input: CustomEntryUpdateInput,
  ): Promise<void> => {
    const updated = await updateCustomEntry(
      customId,
      sectionId,
      entryId,
      input,
      tokenStorage.getAccessToken(),
    );
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              entries: (section.entries ?? []).map((entry) =>
                entry.id === entryId ? { ...entry, ...(updated ?? input) } : entry,
              ),
            }
          : section,
      ),
    );
  };

  const removeEntry = async (sectionId: string, entryId: string): Promise<void> => {
    await deleteCustomEntry(
      customId,
      sectionId,
      entryId,
      tokenStorage.getAccessToken(),
    );
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              entries: (section.entries ?? []).filter(
                (entry) => entry.id !== entryId,
              ),
            }
          : section,
      ),
    );
  };

  return {
    sections,
    addSection,
    updateSection,
    removeSection,
    addEntry,
    updateEntry,
    removeEntry,
  };
}

export type SectionEditorController = ReturnType<typeof useSectionEditor>;
