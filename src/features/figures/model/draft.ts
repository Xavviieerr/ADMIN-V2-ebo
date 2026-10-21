// Draft primitives for the figures create wizard.
//
// Pure, framework-free helpers shared by the create context and every stage.
// Keeping them out of context.tsx leaves that module focused on React state
// ownership instead of data literals and id generation.

export type FigureBasicDraft = {
  fullName: string;
  shortBio: string;
  introBio: string;
  occupation: string;
  gender: string;
  dateOfBirth: string;
  dateOfDeath: string;
  nationality: string;
  ethnicity: string;
  placeOfBirth: string;
  religion: string;
  era: string;
  region: string;
  causeOfDeath: string;
  suggestionNote: string;
  profilePhoto: string;
  otherNames: string[];
  tags: string[];
  notableAchievements: string[];
};

/** Blank draft for a fresh wizard session / after a reset. */
export const createEmptyFigureBasic = (): FigureBasicDraft => ({
  fullName: "",
  shortBio: "",
  introBio: "",
  occupation: "",
  gender: "male",
  dateOfBirth: "",
  dateOfDeath: "",
  nationality: "",
  ethnicity: "",
  placeOfBirth: "",
  religion: "",
  era: "",
  region: "",
  causeOfDeath: "",
  suggestionNote: "",
  profilePhoto: "",
  otherNames: [],
  tags: [],
  notableAchievements: [],
});

/**
 * Client-local id for draft rows. These ids never reach the API (the payload
 * builder strips them); they exist only so React lists stay stable while the
 * admin adds, edits and removes rows.
 */
export function newFigureDraftId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}
