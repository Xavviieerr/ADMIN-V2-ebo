// Single ownership area for Figures domain types.
// Verified contracts (probed against POST /figures): envelope {data,message};
// validation 400 {message:string[]} (409 gives a plain string); property-not-
// exist forbidden for unknown keys anywhere including nested arrays; genders
// male|female|other; status pending|approved|rejected (not settable on POST);
// sortDir ASC|DESC|asc|desc; occupation + relationship enums below (all values
// confirmed accepted); dates YYYY-MM-DD or "N BC" only — empty string and bare
// years rejected, so omit rather than send ""; DELETE 204 then 404.

export type FigureGender = "male" | "female" | "other";

export type FigureStatus = "pending" | "approved" | "rejected";

// `ọdjonẹ` — NOT `ọdụjonẹ`: the latter is rejected 400 by the backend even
// though older code (and the backend's own older error text) used it.
export type FigureOccupation =
  | "ọseghe"
  | "ọdjonẹ"
  | "ọsoine"
  | "ọboine"
  | "ọyona"
  | "activist"
  | "ọchueki"
  | "academia"
  | "religious"
  | "military"
  | "ovie iku"
  | "ovie"
  | "ọfa";

export type FigureRelationship =
  | "ọsẹ"
  | "oni"
  | "orivẹ"
  | "ex_spouse"
  | "ọmọ"
  | "oniovo"
  | "ọsẹ ode"
  | "oni ode"
  | "uvwiomọ"
  | "oniosẹ"
  | "onioni"
  | "uyuvwi"
  | "ọse"
  | "ọfa";

export type BiographyEntry = {
  id?: string;
  title: string;
  content: string;
  order: number;
  photos?: string[];
  translations?: BiographyEntryTranslation[];
};

export type BiographyEntryTranslation = {
  language: string;
  title: string;
  content: string;
};

export type BiographySectionTranslation = {
  language: string;
  title: string;
  overview: string;
};

export type BiographySection = {
  id?: string;
  title: string;
  overview: string;
  order: number;
  entries: BiographyEntry[];
  translations?: BiographySectionTranslation[];
};

export type TimelineEvent = {
  id?: string;
  year: string;
  title: string;
  description: string;
  order: number;
  translations?: TimelineTranslation[];
};

export type TimelineTranslation = {
  language: string;
  title: string;
  description: string;
  order: number;
};

export type FamilyMember = {
  id?: string;
  name: string;
  relationship: string;
  occupation?: string;
  bio?: string;
  photo?: string | null;
  photos?: string[];
  dateOfBirth?: string | null;
  dateOfDeath?: string | null;
  marriageYear?: string | null;
  divorceYear?: string | null;
  linkedFigureId?: string | null;
};

export type FigureExternalLink = {
  id?: string;
  title: string;
  type: string;
  url?: string | null;
  date?: string | null;
  source?: string | null;
  creator?: string | null;
  description?: string | null;
};

export type FigureTranslation = {
  language: string;
  shortBio: string;
  introBio: string;
};

export type RelatedFigureEntry = {
  id: string;
  figureId?: string;
  relatedFigureId: string;
  relationNote?: string | null;
  createdAt?: string;
  relatedFigure?: FigureListItem | null;
};

export type FigureListItem = {
  id: string;
  fullName: string;
  slug?: string;
  profilePhoto?: string | null;
  shortBio?: string | null;
  introBio?: string | null;
  dateOfBirth?: string | null;
  dateOfDeath?: string | null;
  placeOfBirth?: string | null;
  nationality?: string | null;
  ethnicity?: string | null;
  religion?: string | null;
  occupation?: string | null;
  era?: string | null;
  region?: string | null;
  /** Death cause. Optional on the create contract and echoed on reads. */
  causeOfDeath?: string | null;
  status: string;
  submissionType?: string | null;
  createdBy?: { id: string; username?: string } | null;
  createdAt: string;
  updatedAt?: string;
};

export type FiguresPage = {
  items: FigureListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type FigureDetail = FigureListItem & {
  otherNames?: string[];
  gender?: string | null;
  tags?: string[];
  notableAchievements?: string[];
  suggestionNote?: string | null;
  era?: string | null;
  region?: string | null;
  translation?: FigureTranslation | null;
  biography?: BiographySection[];
  timeline?: TimelineEvent[];
  education?: FigureEducation[];
  family?: FamilyMember[];
  externalLinks?: FigureExternalLink[];
  relatedFigures?: RelatedFigureEntry[];
  rejectedBy?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  approvedBy?: string | null;
};

export type FigureEducation = {
  id?: string;
  institution: string;
  degree?: string | null;
  field?: string | null;
  startYear?: string | null;
  endYear?: string | null;
  description?: string | null;
};

export type FigureStats = {
  count: number;
  total?: number;
  approved: number;
  pending: number;
  rejected: number;
};

export type FiguresToolbarFilters = {
  search: string;
  occupation: string;
  status: string;
  sortBy: string;
  sortDir: string;
};

export type FiguresSearchParams = {
  page?: string;
  search?: string;
  occupation?: string;
  category?: string;
  status?: string;
  sortBy?: string;
  sortDir?: string;
  createdBy?: string;
};
