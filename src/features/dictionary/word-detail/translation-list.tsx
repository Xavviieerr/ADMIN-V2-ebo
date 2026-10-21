"use client";

import React, { useEffect, useState } from "react";
import { SingleWord } from "@/features/dictionary/lib";
import { PenBox } from "lucide-react";
import {
  useSingleWordView,
  type SingleWordLang,
} from "@/features/dictionary/word-detail/hooks/useSingleWordView";
import PermissionGate from "@/features/shared/permission-gate";
import { TranslationForm } from "./forms";
import TranslationCard from "./translation-card";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const TranslationList = ({ data }: { data: SingleWord }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { lang, setLang } = useSingleWordView();
  const [view, setView] = useState<"view" | "add">("view");
  const [selected, setSelected] = useState<SingleWord["efaEng"][number]>();
  const [transIndex, setTransIndex] = useState<number>();
  // Pin the language when a form opens. The heading and the submitted
  // `languageType` both read from this value, so they can never disagree if
  // the selector is changed while the form is mounted.
  const [draftLang, setDraftLang] = useState<SingleWordLang>(lang);

  // A language switch closes any open form. Without this an English draft
  // could be saved with languageType "english" while the heading says Korean,
  // which is how translations ended up in the English list.
  useEffect(() => {
    setView("view");
    setSelected(undefined);
    setTransIndex(undefined);
  }, [lang]);

  const openForm = (
    index: number,
    translation?: SingleWord["efaEng"][number],
  ) => {
    setDraftLang(lang);
    setTransIndex(index);
    if (translation) {
      setSelected(translation);
      return;
    }
    setView("add");
  };

  const getTranslations = () => {
    if (lang === "Korean") return data.efaKor;
    return data.efaEng;
  };

  if (view === "add" || (selected && transIndex != undefined)) {
    return (
      <TranslationForm
        language={draftLang}
        selected={selected}
        type={selected ? "edit" : "add"}
        transIndex={transIndex}
        sense={data.oho.find((s) => s.kere === transIndex)}
        ota={data.ota}
        onClose={() => {
          setSelected(undefined);
          setView("view");
          setTransIndex(undefined);
        }}
      />
    );
  }

  const items = [];

  for (let transIndex = 0; transIndex < data.oho.length; transIndex++) {
    const translation = getTranslations().find(
      (translation) => translation.kere === transIndex + 1,
    );

    if (!translation || !translation.otaWord) {
      items.push(
        <div
          key={transIndex}
          className="flex flex-col items-center justify-center input py-7 gap-4 my-10"
        >
          <p>
            {t("common.dictionary.noTranslations", `No ${lang} translations found for “${data.oho[transIndex]?.oto || `Kere ${transIndex + 1}`}”`).replace("{lang}", lang).replace("{kere}", String(transIndex + 1)).replace("{sense}", data.oho[transIndex]?.oto || `Kere ${transIndex + 1}`)}
          </p>
          <PermissionGate permission="edit_word">
            <button
              onClick={() => openForm(transIndex + 1, translation)}
              className="secondary-btn px-10 flex items-center gap-3 py-2"
            >
              <PenBox width={16} /> {t("common.add", "Add")}
            </button>
          </PermissionGate>
        </div>,
      );
    } else {
      items.push(
        <TranslationCard
          key={transIndex}
          translation={translation}
          transIndex={transIndex}
          lang={lang}
          sense={
            data.oho.find((s) => s.kere === translation.kere) ??
            data.oho[transIndex]
          }
          onEdit={() => openForm(transIndex + 1, translation)}
        />,
      );
    }
  }

  return (
    <>
      {/* The language selector lives here rather than in the tab bar so it can
          be hidden while a form is open — the form's language must stay fixed. */}
      <div className="mt-8 mb-2 flex flex-col gap-2">
        <label htmlFor="translation-lang" className="text-sm">
          {t("common.dictionary.translationLanguage", "Translation language")}
        </label>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as SingleWordLang)}
          id="translation-lang"
          className="input h-12 w-full max-w-xs text-sm capitalize bg-secondary-bg max-md:max-w-full"
        >
          {[
            { value: "English", label: t("common.dictionary.englishLang", "English") },
            { value: "Korean", label: t("common.dictionary.koreanLang", "Korean") },
          ].map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-white bg-secondary-bg capitalize"
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {items}
    </>
  );
};

export default TranslationList;
