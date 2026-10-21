import { validateFigureBasic } from "../model/validation";
import type {
  BiographySection,
  FamilyMember,
  FigureExternalLink,
  TimelineEvent,
} from "../model/types";
import type { FigureBasicDraft } from "../model/draft";

export type StageState = "notStarted" | "inProgress" | "complete";

/** i18n key for a stage state, so the table stays render-only. */
export function stageStateLabelKey(state: StageState): string {
  if (state === "complete") return "figures.stages.complete";
  if (state === "inProgress") return "figures.stages.inProgress";
  return "figures.stages.notStarted";
}

/** Fallback English labels for {@link stageStateLabelKey}. */
export const STAGE_STATE_LABELS: Record<StageState, string> = {
  complete: "Completed",
  inProgress: "In Progress",
  notStarted: "Not Started",
};

export function basicStageState(basic: FigureBasicDraft): StageState {
  const errors = validateFigureBasic(basic as never);
  if (Object.keys(errors).length === 0) return "complete";
  const filledCount = [basic.fullName, basic.shortBio, basic.introBio, basic.occupation].filter(
    (v) => v.trim(),
  ).length;
  const hasExtras =
    basic.tags.length > 0 ||
    basic.otherNames.length > 0 ||
    basic.notableAchievements.length > 0 ||
    basic.profilePhoto.trim() !== "";
  if (filledCount > 0 || hasExtras) return "inProgress";
  return "notStarted";
}

export function biographyStageState(sections: BiographySection[]): StageState {
  if (!sections || sections.length === 0) return "notStarted";
  const hasContent = sections.some(
    (s) =>
      (s.title ?? "").trim() ||
      (s.overview ?? "").trim() ||
      (s.entries ?? []).some((e) => (e.title ?? "").trim() || (e.content ?? "").trim()),
  );
  return hasContent ? "complete" : "inProgress";
}

export function familyStageState(members: FamilyMember[]): StageState {
  if (!members || members.length === 0) return "notStarted";
  const hasContent = members.some((m) => (m.name ?? "").trim());
  return hasContent ? "complete" : "inProgress";
}

export function timelineStageState(
  events: TimelineEvent[],
  links: FigureExternalLink[],
): StageState {
  const evts = events as { title?: string; description?: string }[];
  const lnks = links as { title?: string; type?: string }[];
  const hasEvents = (evts ?? []).some(
    (e) => (e.title ?? "").trim() || (e.description ?? "").trim(),
  );
  const hasLinks = (lnks ?? []).some((l) => (l.title ?? "").trim() || (l.type ?? "").trim());
  if (!hasEvents && !hasLinks) return "notStarted";
  return hasEvents && hasLinks ? "complete" : "inProgress";
}
