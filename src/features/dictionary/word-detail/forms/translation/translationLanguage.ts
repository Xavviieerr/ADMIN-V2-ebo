import { getPOS } from "@/helpers";
import {
  useSingleWordView,
  type SingleWordLang,
} from "@/features/dictionary/word-detail/hooks/useSingleWordView";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/**
 * `language` pins the language an open form was started in. The form header
 * and the submitted `languageType` must both read from that value, otherwise
 * switching the language selector mid-form labels the form "Korean" while
 * still posting `languageType: "english"` (the translation then appears under
 * the English list).
 */
export function useTranslationLanguage(language?: SingleWordLang) {
  const { lang: urlLang } = useSingleWordView();
  const lang = language ?? urlLang;
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const formatLang = () => {
    const lowLang = lang.toLowerCase();
    if (lowLang === "english") return "eng";
    if (lowLang === "korean") return "kor";
    return "urh";
  };

  const pos = getPOS(formatLang());
  const isKorean = lang.toLowerCase() === "korean";

  return {
    lang,
    pos,
    title: isKorean
      ? t("common.dictionary.koreanTranslation", "Korean Translation")
      : t("common.dictionary.englishTranslation", "English Translation"),
    examplesTitle: isKorean
      ? t("common.dictionary.koreanExamples", "Korean Examples")
      : t("common.dictionary.englishExamples", "English Examples"),
  };
}
