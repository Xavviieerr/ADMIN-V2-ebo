"use client";

import { useKeyboardField } from "@/features/shared/keyboard";
import { Plus, X } from "lucide-react";
import React, { useId, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const SynonymInput = ({
  values,
  addValue,
  removeValue,
  label,
  placeholder,
  selectedLabel,
  lang,
}: {
  values: string[];
  addValue: (v: { ota: string; egba: string }) => void;
  removeValue: (v: string) => void;
  label?: string;
  placeholder: string;
  selectedLabel?: string;
  lang?: "urh" | "eng" | "kor";
}) => {
  const [input, setInput] = useState({
    ota: "",
    egba: "gan",
  });

  const { register, bind } = useKeyboardField<HTMLInputElement>();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const idPrefix = useId();
  const inputId = `synonym-input-${idPrefix}`;
  const selectId = `synonym-variety-${idPrefix}`;

  const strengthSuffix =
    lang === "urh"
      ? ` (${t("common.dictionary.urhoboLang", "Urhobo")})`
      : lang === "kor"
        ? ` (${t("common.dictionary.koreanLang", "Korean")})`
        : lang === "eng"
          ? ` (${t("common.dictionary.englishLang", "English")})`
          : "";
  const strengthLabel = `${t("common.dictionary.synonymStrength", "Synonym strength")}${strengthSuffix}`;

  const handleAdd = () => {
    if (!input.ota.trim() || values.includes(input.ota.trim().toLowerCase()))
      return setInput({ ota: "", egba: "gan" });

    addValue(input);
    setInput({ ota: "", egba: "gan" });
  };

  const handleRemove = (value: string) => {
    removeValue(value);
    setInput({ ota: "", egba: "gan" });
  };
  return (
    <div className="flex flex-col gap-3">
      {values.length > 0 && (
        <>
          {selectedLabel && (
            <p className="text-sm font-medium text-gray-txt-50">
              {selectedLabel}:
            </p>
          )}
          <div className="flex max-w-full overflow-x-scroll custom-scrollbar items-center gap-3 text-sm">
            {values.map((item, index) => (
              <div
                key={item + index}
                onClick={() => handleRemove(item)}
                className="px-5 py-2 border border-gray-txt-50 rounded-full flex items-center gap-2 group cursor-pointer capitalize"
              >
                {item}
                <X
                  strokeWidth={1}
                  size={16}
                  className="group-hover:text-red-400"
                />
              </div>
            ))}
          </div>
        </>
      )}

      <div className="flex flex-col gap-2">
        {label && <label htmlFor={inputId}>{label}</label>}

        <div className="flex min-w-0 items-center gap-2">
          <input
            ref={register}
            type="text"
            id={inputId}
            aria-label={label ? undefined : placeholder}
            data-keyboard-managed="true"
            placeholder={placeholder}
            value={input.ota}
            onChange={(e) => setInput({ ...input, ota: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
            onFocus={bind}
            className="input h-10 min-w-0 flex-1 py-0 text-sm"
          />

          <label htmlFor={selectId} className="sr-only">
            {strengthLabel}
          </label>
          <select
            value={input.egba}
            onChange={(e) => setInput({ ...input, egba: e.target.value })}
            id={selectId}
            className="input h-10 w-auto shrink-0 py-0 text-sm capitalize"
          >
            {[
              {
                value: "gan",
                label:
                  lang === "urh"
                    ? "gan"
                    : lang === "kor"
                      ? t("common.dictionary.strongOptionKo", "강한")
                      : t("common.dictionary.strongOption", "strong"),
              },
              {
                value: "guo",
                label:
                  lang === "urh"
                    ? "guo"
                    : lang === "kor"
                      ? t("common.dictionary.weakOptionKo", "약한")
                      : t("common.dictionary.weakOption", "weak"),
              },
            ].map((pos) => (
              <option
                key={pos.value}
                value={pos.value}
                className="text-white bg-secondary-bg capitalize"
              >
                {pos.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAdd}
            aria-label={t("common.dictionary.addSynonym", "Add synonym")}
            className="secondary-btn flex h-10 shrink-0 items-center justify-center px-3 py-0 font-medium"
          >
            <Plus strokeWidth={1.4} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SynonymInput;
