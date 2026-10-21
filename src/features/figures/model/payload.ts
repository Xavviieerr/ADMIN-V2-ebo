// Payload mapping: wizard draft → verified POST/PATCH /figures contract.
// Only backend-supported fields are emitted. Empty strings for dates are
// omitted (backend rejects them); date-only/BC/null are passed through.
//
// Mirrors the verified backend contract in model/types.ts. Not emitted here
// (no verified create contract / deliberately out of scope this pass):
//   - education[]: FigureEducation only types a read shape, so nothing is sent.
//   - family[].linkedFigureId + relatedFigures[]: link pickers out of scope.
//   - translation[]: top-level block — POST /figures 500s for any value of it,
//     so it is neither collected by the wizard nor sent. See the note inside
//     buildFigureCreatePayload.
// The three above are omitted entirely rather than sent as empty, so a PATCH
// can never clobber existing values with junk.

import type {
  BiographyEntry,
  BiographyEntryTranslation,
  BiographySection,
  BiographySectionTranslation,
  FamilyMember,
  FigureExternalLink,
  TimelineEvent,
  TimelineTranslation,
} from "./types";

/**
 * The verified POST /figures create contract. This is the authoritative
 * shape for outgoing data — the API layer imports it from here. Fields are
 * optional because the backend enforces presence itself; the client only
 * sends what the wizard actually collected.
 *
 * Deliberately not emitted by the builder (documented in payload.ts):
 * education[], family[].linkedFigureId, relatedFigures[].
 */
export type FigureCreateInput = {
  fullName: string;
  /** Backend minimum is 10 characters (verified 400 below that). */
  shortBio: string;
  /** Optional upstream — omitted entirely when blank. */
  introBio?: string;
  occupation: string;
  gender?: string;
  dateOfBirth?: string | null;
  dateOfDeath?: string | null;
  /** Death cause. Optional on create and echoed on reads. */
  causeOfDeath?: string;
  nationality?: string;
  ethnicity?: string;
  placeOfBirth?: string;
  religion?: string;
  era?: string;
  region?: string;
  suggestionNote?: string;
  profilePhoto?: string;
  otherNames?: string[];
  tags?: string[];
  notableAchievements?: string[];
  biography?: BiographySection[];
  family?: FamilyMember[];
  timeline?: TimelineEvent[];
  externalLinks?: FigureExternalLink[];
  // NOTE: the top-level `translation` field is absent by design — see the
  // note at buildFigureCreatePayload. Nested `translations` arrays inside
  // biography/timeline ARE sent and work.
};

/**
 * Accepted values for the nested `translations[].language` arrays (the
 * backend additionally lists `any` and `korean`; we don't offer them).
 */
export const TRANSLATION_LANGUAGES = ["english", "urhobo"] as const;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

export type FigureBiographyDraft = {
  sections: BiographySection[];
};

export type FigureFamilyDraft = {
  members: FamilyMember[];
};

export type FigureTimelineDraft = {
  events: TimelineEvent[];
};

export type FigureLinksDraft = {
  links: FigureExternalLink[];
};

/** The whole wizard draft. Only backend-supported fields live here. */
export type FigureWizardDraft = {
  // Basic info
  fullName: string;
  shortBio: string;
  introBio: string;
  occupation: string;
  gender?: string;
  dateOfBirth?: string | null;
  dateOfDeath?: string | null;
  nationality?: string;
  ethnicity?: string;
  placeOfBirth?: string;
  religion?: string;
  era?: string;
  region?: string;
  causeOfDeath?: string;
  suggestionNote?: string;
  profilePhoto?: string;
  otherNames?: string[];
  tags?: string[];
  notableAchievements?: string[];
  // Stage blocks
  biography: FigureBiographyDraft;
  family: FigureFamilyDraft;
  timeline: FigureTimelineDraft;
  externalLinks: FigureLinksDraft;
};

// `cleanOptional` never yields null: both undefined and blank collapse to
// undefined, so the honest return type is `string | undefined`. This matters
// because the flat create fields are plain `string` — an over-wide `| null`
// here would let a null through to fields the backend rejects.
function cleanOptional(value: string | undefined | null): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed;
}

function cleanDate(value: string | undefined | null): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed;
}

function cleanList(values: string[] | undefined): string[] | undefined {
  if (!values || values.length === 0) return undefined;
  const trimmed = values.map((v) => v.trim()).filter(Boolean);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function buildFigureCreatePayload(draft: FigureWizardDraft): FigureCreateInput {
  const payload: FigureCreateInput = {
    fullName: draft.fullName.trim(),
    shortBio: draft.shortBio.trim(),
    occupation: draft.occupation.trim(),
  };

  // Optional upstream: omit rather than send an empty string.
  const introBio = cleanOptional(draft.introBio);
  if (introBio !== undefined) payload.introBio = introBio;

  const gender = draft.gender?.trim();
  if (gender) payload.gender = gender;

  // Dates are omitted when blank — POST /figures rejects empty strings here.
  const dob = cleanDate(draft.dateOfBirth);
  if (dob !== undefined) payload.dateOfBirth = dob;
  const dod = cleanDate(draft.dateOfDeath);
  if (dod !== undefined) payload.dateOfDeath = dod;
  const causeOfDeath = cleanOptional(draft.causeOfDeath);
  if (causeOfDeath !== undefined) payload.causeOfDeath = causeOfDeath;

  const nationality = cleanOptional(draft.nationality);
  if (nationality !== undefined) payload.nationality = nationality;
  const ethnicity = cleanOptional(draft.ethnicity);
  if (ethnicity !== undefined) payload.ethnicity = ethnicity;
  const pob = cleanOptional(draft.placeOfBirth);
  if (pob !== undefined) payload.placeOfBirth = pob;
  const religion = cleanOptional(draft.religion);
  if (religion !== undefined) payload.religion = religion;
  const era = cleanOptional(draft.era);
  if (era !== undefined) payload.era = era;
  const region = cleanOptional(draft.region);
  if (region !== undefined) payload.region = region;
  const note = cleanOptional(draft.suggestionNote);
  if (note !== undefined) payload.suggestionNote = note;
  const photo = cleanOptional(draft.profilePhoto);
  if (photo !== undefined) payload.profilePhoto = photo;

  const otherNames = cleanList(draft.otherNames);
  if (otherNames) payload.otherNames = otherNames;
  const tags = cleanList(draft.tags);
  if (tags) payload.tags = tags;
  const achievements = cleanList(draft.notableAchievements);
  if (achievements) payload.notableAchievements = achievements;

  // The top-level `translation` block is intentionally absent. POST /figures
  // returns a bare 500 for ANY value of this field — verified against the dev
  // backend with an empty array, with an English entry and with an Urhobo
  // entry, while every other field in the same payload returned 201. Sending
  // it would break figure creation outright, so the wizard no longer collects
  // or emits it. Nested `translations` inside biography/timeline sections are
  // unaffected (confirmed 201) and are built below.
  //
  // When the backend fixes that column/relation, reintroduce a `translation`
  // field on FigureCreateInput + FigureWizardDraft and emit it here.

  const biography = buildBiography(draft.biography.sections);
  if (biography) payload.biography = biography;

  const family = buildFamily(draft.family.members);
  if (family) payload.family = family;

  const timeline = buildTimeline(draft.timeline.events);
  if (timeline) payload.timeline = timeline;

  const externalLinks = buildExternalLinks(draft.externalLinks.links);
  if (externalLinks) payload.externalLinks = externalLinks;

  return payload;
}

function buildBiography(sections: BiographySection[]): BiographySection[] | undefined {
  if (!sections || sections.length === 0) return undefined;
  const out: BiographySection[] = [];
  sections.forEach((section, sectionIndex) => {
    const title = section.title.trim();
    const overview = section.overview.trim();
    if (!title && !overview) return;

    // Nested translations are supported upstream (verified 201), so they must
    // be carried through — dropping them would make the translation panel a
    // silent no-op. Ids are stripped: client-local ids 400 on POST.
    const sectionTranslations: BiographySectionTranslation[] = (section.translations ?? [])
      .map((tr) => ({
        language: tr.language.trim(),
        title: (tr.title ?? "").trim(),
        overview: (tr.overview ?? "").trim(),
      }))
      .filter((tr) => tr.language && (tr.title || tr.overview));

    const entries: BiographyEntry[] = (section.entries ?? [])
      .map((entry, entryIndex) => {
        const entryTitle = entry.title.trim();
        const content = entry.content.trim();
        const photos = (entry.photos ?? []).map((p) => p.trim()).filter(Boolean);
        const entryTranslations: BiographyEntryTranslation[] = (
          entry.translations ?? []
        )
          .map((tr) => ({
            language: tr.language.trim(),
            title: (tr.title ?? "").trim(),
            content: (tr.content ?? "").trim(),
          }))
          .filter((tr) => tr.language && (tr.title || tr.content));
        // No `id`: client-local ids must never reach POST /figures.
        return {
          title: entryTitle,
          content,
          order: entry.order ?? entryIndex + 1,
          ...(photos.length > 0 ? { photos } : {}),
          ...(entryTranslations.length > 0 ? { translations: entryTranslations } : {}),
        } satisfies BiographyEntry;
      })
      .filter((entry) => entry.title || entry.content);

    out.push({
      title,
      overview,
      order: section.order ?? sectionIndex + 1,
      entries,
      ...(sectionTranslations.length > 0 ? { translations: sectionTranslations } : {}),
    });
  });
  return out.length > 0 ? out : undefined;
}

function buildFamily(members: FamilyMember[]): FamilyMember[] | undefined {
  if (!members || members.length === 0) return undefined;
  const out: FamilyMember[] = [];
  members.forEach((member) => {
    const name = member.name.trim();
    if (!name) return;
    const relationship = member.relationship.trim();
    const occupation = cleanOptional(member.occupation);
    const bio = cleanOptional(member.bio);
    const photo = cleanOptional(member.photo ?? undefined);
    const dateOfBirth = cleanDate(member.dateOfBirth);
    const dateOfDeath = cleanDate(member.dateOfDeath);
    const marriageYear = cleanOptional(member.marriageYear ?? undefined);
    const divorceYear = cleanOptional(member.divorceYear ?? undefined);
    const photos = (member.photos ?? []).map((p) => p.trim()).filter(Boolean);
    out.push({
      name,
      relationship,
      ...(occupation !== undefined ? { occupation } : {}),
      ...(bio !== undefined ? { bio } : {}),
      ...(photo !== undefined ? { photo } : {}),
      ...(dateOfBirth !== undefined ? { dateOfBirth } : {}),
      ...(dateOfDeath !== undefined ? { dateOfDeath } : {}),
      ...(marriageYear !== undefined ? { marriageYear } : {}),
      ...(divorceYear !== undefined ? { divorceYear } : {}),
      ...(photos.length > 0 ? { photos } : {}),
    });
  });
  return out.length > 0 ? out : undefined;
}

function buildTimeline(events: TimelineEvent[]): TimelineEvent[] | undefined {
  if (!events || events.length === 0) return undefined;
  const out: TimelineEvent[] = [];
  events.forEach((event, index) => {
    const title = event.title.trim();
    const description = event.description.trim();
    if (!title && !description) return;
    const translations: TimelineTranslation[] = (event.translations ?? [])
      .map((tr, trIndex) => ({
        language: tr.language.trim(),
        title: tr.title.trim(),
        description: tr.description.trim(),
        order: tr.order ?? trIndex + 1,
      }))
      .filter((tr) => tr.language && (tr.title || tr.description));
    out.push({
      year: event.year.trim(),
      title,
      description,
      order: event.order ?? index + 1,
      ...(translations.length > 0 ? { translations } : {}),
    });
  });
  return out.length > 0 ? out : undefined;
}

function buildExternalLinks(links: FigureExternalLink[]): FigureExternalLink[] | undefined {
  if (!links || links.length === 0) return undefined;
  const out: FigureExternalLink[] = [];
  links.forEach((link) => {
    const title = link.title.trim();
    const type = (link.type ?? "").trim();
    const url = cleanOptional(link.url ?? undefined);
    if (!title || !type) return;
    const date = cleanOptional(link.date ?? undefined);
    const source = cleanOptional(link.source ?? undefined);
    const creator = cleanOptional(link.creator ?? undefined);
    const description = cleanOptional(link.description ?? undefined);
    out.push({
      title,
      type,
      ...(url !== undefined ? { url } : {}),
      ...(date !== undefined ? { date } : {}),
      ...(source !== undefined ? { source } : {}),
      ...(creator !== undefined ? { creator } : {}),
      ...(description !== undefined ? { description } : {}),
    });
  });
  return out.length > 0 ? out : undefined;
}

/** Editable fields on the figure edit screen. */
export type FigureUpdateDraft = {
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
  profilePhoto: string;
};

/**
 * PATCH /figures body for the edit screen.
 *
 * Required fields are always sent (trimmed). Optional fields are omitted when
 * blank rather than sent as empty strings — the backend rejects blank values
 * on several of them.
 */
export function buildFigureUpdatePayload(
  draft: FigureUpdateDraft,
): Partial<FigureCreateInput> {
  const payload: Partial<FigureCreateInput> = {
    fullName: draft.fullName.trim(),
    shortBio: draft.shortBio.trim(),
    occupation: draft.occupation.trim(),
  };

  const introBio = cleanOptional(draft.introBio);
  if (introBio !== undefined) payload.introBio = introBio;

  const gender = draft.gender.trim();
  if (gender) payload.gender = gender;

  const dateOfBirth = cleanDate(draft.dateOfBirth);
  if (dateOfBirth !== undefined) payload.dateOfBirth = dateOfBirth;

  const dateOfDeath = cleanDate(draft.dateOfDeath);
  if (dateOfDeath !== undefined) payload.dateOfDeath = dateOfDeath;

  const nationality = cleanOptional(draft.nationality);
  if (nationality !== undefined) payload.nationality = nationality;

  const ethnicity = cleanOptional(draft.ethnicity);
  if (ethnicity !== undefined) payload.ethnicity = ethnicity;

  const placeOfBirth = cleanOptional(draft.placeOfBirth);
  if (placeOfBirth !== undefined) payload.placeOfBirth = placeOfBirth;

  const profilePhoto = cleanOptional(draft.profilePhoto);
  if (profilePhoto !== undefined) payload.profilePhoto = profilePhoto;

  return payload;
}
