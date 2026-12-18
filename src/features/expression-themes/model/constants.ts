export const EXPRESSION_THEMES_PATH = "/guonopedia/expressions/themes";

export const THEME_LANGUAGES = [
  "english",
  "spanish",
  "french",
  "german",
  "italian",
  "chinese",
  "japanese",
  "korean",
  "hindi",
  "arabic",
  "russian",
  "portuguese",
  "edo",
  "yoruba",
  "igbo",
  "hausa",
  "urhobo",
  "others",
] as const;

export type ThemeLanguage = (typeof THEME_LANGUAGES)[number];

export const THEME_LANGUAGE_LABEL_KEYS: Record<string, string> = {
  english: "languages.english",
  spanish: "languages.spanish",
  french: "languages.french",
  german: "languages.german",
  italian: "languages.italian",
  chinese: "languages.chinese",
  japanese: "languages.japanese",
  korean: "languages.korean",
  hindi: "languages.hindi",
  arabic: "languages.arabic",
  russian: "languages.russian",
  portuguese: "languages.portuguese",
  edo: "languages.edo",
  yoruba: "languages.yoruba",
  igbo: "languages.igbo",
  hausa: "languages.hausa",
  urhobo: "languages.urhobo",
  others: "languages.others",
};
