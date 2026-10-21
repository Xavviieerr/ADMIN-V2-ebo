"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import BusinessProfileForm from "./business-profile-form";
import { type FieldErrors } from "./field-error";
import { useAddPlaceDraft } from "./context";
import { PLACE_VALIDATION_EN, validateBusinessProfile } from "../model/validation";
import { PLACES_ADD_PATH } from "../model/routes";

const BusinessStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic, profile } = useAddPlaceDraft();
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleDone = () => {
    const profileErrors = validateBusinessProfile(profile ?? undefined);
    if (Object.keys(profileErrors).length > 0) {
      setErrors(profileErrors as FieldErrors);
      const first = Object.values(profileErrors)[0] as string;
      toast.error(t(first, PLACE_VALIDATION_EN[first] ?? first));
      return;
    }
    setErrors({});
    router.push(PLACES_ADD_PATH);
  };

  return (
    <>
      {stage === "business" && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-white font-medium text-lg">
              {t("places.form.profileTitle", "Business Profile (optional)")}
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

          {basic.type !== "business" ? (
            <p className="text-sm text-gray-400 mt-8">
              {t(
                "places.form.profileHint",
                "Only for business places. The profile starts unclaimed; claiming happens through ownership claims.",
              )}
            </p>
          ) : (
            <BusinessProfileForm errors={errors} />
          )}
        </div>
      )}
    </>
  );
};

export default BusinessStage;
