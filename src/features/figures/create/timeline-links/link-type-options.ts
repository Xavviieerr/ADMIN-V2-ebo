// Link type vocabulary for the figures "external links" editor.
// `value` is the backend contract literal; label keys are resolved at render.
export const FIGURE_LINK_TYPE_OPTIONS = [
  { value: "website", labelKey: "figures.form.linkTypeWebsite", label: "Website" },
  { value: "video", labelKey: "figures.form.linkTypeVideo", label: "Video" },
  { value: "audio", labelKey: "figures.form.linkTypeAudio", label: "Audio" },
  { value: "article", labelKey: "figures.form.linkTypeArticle", label: "Article" },
  { value: "other", labelKey: "figures.form.linkTypeOther", label: "Other" },
] as const;

export type FigureLinkType = (typeof FIGURE_LINK_TYPE_OPTIONS)[number]["value"];

export const FIGURE_DEFAULT_LINK_TYPE: FigureLinkType = "website";
