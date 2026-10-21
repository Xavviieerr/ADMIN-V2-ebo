"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import BasicInfoForm from "./basic-info-form";
import { type FieldErrors } from "./field-error";
import { useAddFigureDraft } from "./context";
import { FIGURE_VALIDATION_EN, validateFigureBasic } from "../model/validation";
import { stageHref } from "./stage-nav";

// NOTE: this stage deliberately has no top-level "Translation" panel. POST
// /figures returns a bare 500 for ANY value of the `translation` field
// (verified with an empty array, an English entry and an Urhobo entry, while
// every other field in the same payload returned 201), so collecting it here
// would break figure creation outright. Translations remain fully supported —
// and editable — inside the Biography and Timeline sections, which use
// per-entry `translations` arrays that save correctly.
const BasicInfoStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic } = useAddFigureDraft();
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleDone = () => {
    const basicErrors = validateFigureBasic(basic as never);
    if (Object.keys(basicErrors).length > 0) {
      setErrors(basicErrors as FieldErrors);
      const first = Object.values(basicErrors)[0] as string;
      toast.error(t(first, FIGURE_VALIDATION_EN[first] ?? first));
      return;
    }
    setErrors({});
    router.push(stageHref("biography"));
  };

  return (
    <>
      {stage === "basicInfo" && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
            <div>
              <h2 className="text-white font-medium text-lg">
                {t("figures.stages.basicInfo", "Basic Info")}
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                {t(
                  "figures.form.basicHint",
                  "Who they are: name, short bio, occupation, dates and the profile photo.",
                )}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button type="button" onClick={handleDone} className="primary-btn font-medium">
                {t("figures.form.doneBtn", "Done")}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6 w-full mt-8">
            <BasicInfoForm errors={errors} />
          </div>
        </div>
      )}
    </>
  );
};

export default BasicInfoStage;
