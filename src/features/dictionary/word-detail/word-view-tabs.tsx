"use client";

import React from "react";
import { useSingleWordView } from "@/features/dictionary/word-detail/hooks/useSingleWordView";
import { useSingleWordSenseContext } from "./contexts/SingleWordSenseContext";
import { useSingleWordReviewContext } from "./contexts/SingleWordReviewContext";
import PermissionGate from "@/features/shared/permission-gate";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const Tabs = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { tab, setTab } = useSingleWordView();
  const { setSenseView } = useSingleWordSenseContext();
  const { setReviewView } = useSingleWordReviewContext();

  return (
    <div className="my-8 flex items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
      <div
        role="tablist"
        className="grid w-full grid-cols-3 border-b border-gray-txt-50 sm:flex sm:w-fit"
      >
        {["senses", "translations", "reviews"].map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item as "senses" | "translations" | "reviews")}
            className={`min-w-0 px-2 pb-2 text-center text-sm sm:px-5 sm:text-base ${
              tab === item ? "border-b-2 border-foreground-50" : ""
            } cursor-pointer`}
          >
            <p className="break-words capitalize">
              {t(`common.dictionary.${item}Tab`, item)}
            </p>
          </button>
        ))}
      </div>

      <PermissionGate permission="edit_word">
        {tab === "senses" && (
          <button
            type="button"
            onClick={() => setSenseView("add")}
            className="secondary-btn py-3 text-sm max-md:w-full"
          >
            {t("common.dictionary.addSense", "Add Sense")}
          </button>
        )}
      </PermissionGate>

      {tab === "reviews" && (
        <button
          type="button"
          onClick={() => setReviewView("add")}
          className="secondary-btn py-3 text-sm max-md:w-full max-md:shrink-0"
        >
          {t("common.dictionary.addReview", "Add Review")}
        </button>
      )}
    </div>
  );
};

export default Tabs;
