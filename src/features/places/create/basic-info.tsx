"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import BasicInfoForm from "./basic-info-form";
import { type FieldErrors } from "./field-error";
import { useAddPlaceDraft } from "./context";
import { PLACE_VALIDATION_EN, validatePlaceRecord } from "../model/validation";
import { placeStageHref } from "../model/routes";

const BasicInfoStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic } = useAddPlaceDraft();
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleDone = () => {
    const recordErrors = validatePlaceRecord({
      name: basic.name,
      description: basic.summary,
      type: basic.type,
    });
    if (Object.keys(recordErrors).length > 0) {
      setErrors(recordErrors as FieldErrors);
      const first = Object.values(recordErrors)[0] as string;
      toast.error(t(first, PLACE_VALIDATION_EN[first] ?? first));
      return;
    }
    setErrors({});
    router.push(placeStageHref("location"));
  };

  return (
    <>
      {stage === "basicInfo" && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-white font-medium text-lg">
              {t("places.form.basicInfoTitle", "Basic Info")}
            </h2>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleDone}
                className="primary-btn font-medium"
              >
                {t("places.form.doneBtn", "Done")}
              </button>
            </div>
          </div>

          <div className="flex flex-col px-8 py-6 bg-gray-txt-100 rounded-md w-full mt-8">
            <BasicInfoForm errors={errors} />
          </div>
        </div>
      )}
    </>
  );
};

export default BasicInfoStage;
