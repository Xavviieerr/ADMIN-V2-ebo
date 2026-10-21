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
    <div className="flex max-md:flex-col gap-4 items-center justify-between my-8">
      <div className="flex items-center border-b border-gray-txt-50 w-fit max-w-full overflow-x-auto no-scrollbar">
        {["senses", "translations", "reviews"].map((item) => (
          <button
            key={item}
            onClick={() => setTab(item as "senses" | "translations" | "reviews")}
            className={`px-5 ${tab === item ? "border-b-2 border-foreground-50" : ""} pb-2 cursor-pointer`}
          >
            <p className="capitalize">{t(`common.dictionary.${item}Tab`, item)}</p>
          </button>
        ))}
      </div>

      <PermissionGate permission="edit_word">
        {tab === "senses" && (
          <button
            onClick={() => setSenseView("add")}
            className="secondary-btn max-md:w-full py-3 text-sm"
          >
            {" "}
            {t("common.dictionary.addSense", "Add Sense")}
          </button>
        )}
      </PermissionGate>

      {tab === "reviews" && (
        <button
          onClick={() => setReviewView("add")}
          className="secondary-btn max-md:w-full py-3 text-sm"
        >
          {t("common.dictionary.addReview", "Add Review")}
        </button>
      )}
    </div>
  );
};

export default Tabs;
