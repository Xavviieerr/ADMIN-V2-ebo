import { PenBox, Trash2 } from "lucide-react";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { isLocalTranslationId } from "./translation-plan";

export type TranslationDraft = {
  id: string;
  translation: string;
  notes: string;
};

// Local translations list for the edit flow.
function TranslationList({
  translations,
  onEdit,
  onRemoveLocal,
}: {
  translations: TranslationDraft[];
  onEdit: (id: string) => void;
  onRemoveLocal: (id: string) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  if (translations.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 w-full text-sm">
      {translations.map((item) => (
        <div
          key={item.id}
          className="flex flex-col gap-1 md:px-5 px-3 py-2 pr-24 md:pr-5 md:group-hover:pr-24 w-full border border-gray-txt-50/30 relative rounded-md group min-w-0"
        >
          <span className="line-clamp-1 font-medium">
            {item.translation}
          </span>
          <span className="break-words">{item.notes}</span>

          <div className="flex md:hidden md:group-hover:flex gap-6 items-center bg-secondary-bg px-5 py-2 rounded-full absolute right-0 top-0">
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              className="cursor-pointer"
              aria-label={t("names.form.editTranslationAria", "Edit translation")}
            >
              <PenBox />
            </button>
            {/* Saved translations cannot be deleted: the backend exposes no
                DELETE translation endpoint (verified). New, unsaved entries can
                still be removed locally before saving. */}
            {isLocalTranslationId(item.id) && (
              <button
                type="button"
                onClick={() => onRemoveLocal(item.id)}
                className="cursor-pointer text-base-red"
                aria-label={t(
                  "names.form.removeTranslationAria",
                  "Remove translation",
                )}
              >
                <Trash2 />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default TranslationList;
