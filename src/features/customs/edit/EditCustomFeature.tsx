"use client";

import React from "react";
import Link from "next/link";
import { Loader } from "lucide-react";
import { ErrorWidget, GoBackButton } from "@/features/shared";
import {
  useAppBack,
  useOrigin,
  withOrigin,
} from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomDetail } from "../model/types";
import { customDetailHref } from "../model/constants";
import BasicFields from "../components/BasicFields";
import MediaFields from "../components/MediaFields";
import { useEditCustomForm } from "../hooks/useCustomForm";

const EditCustomFeature: React.FC<{ initial: CustomDetail }> = ({ initial }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const goBack = useAppBack();
  const coreController = useEditCustomForm(initial);
  const detailHref = withOrigin(customDetailHref(initial.id), origin);
  const sectionsHref = withOrigin(
    `${customDetailHref(initial.id)}?tab=sections`,
    origin,
  );

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white pb-20">
      <GoBackButton fallbackHref={detailHref} />

      <div className="dark-box w-full">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-white font-medium text-lg">
              {t("customs.form.editTitle", "Edit Custom")}
            </h2>
            {coreController.dirty && (
              <span className="text-xs text-amber-300">
                {t("customs.form.unsavedChanges", "Unsaved core changes")}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={coreController.save}
            disabled={coreController.saving}
            className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {coreController.saving && <Loader className="animate-spin" size={16} />}
            {t("customs.form.saveChanges", "Save Changes")}
          </button>
        </div>

        <ErrorWidget
          message={coreController.formError}
          action={coreController.clearFormError}
        />

        <div className="flex flex-col gap-6 mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-white/10 bg-gray-txt-100 p-4">
            <p className="text-sm text-gray-300">
              {t(
                "customs.form.manageSectionsHint",
                "Sections and entries are managed from the detail page. Each section and entry saves independently.",
              )}
            </p>
            <Link href={sectionsHref} className="secondary-btn text-center shrink-0">
              {t("customs.form.manageSections", "Manage sections & entries")}
            </Link>
          </div>

          <BasicFields
            core={coreController.core}
            errors={coreController.errors}
            patch={coreController.patchCore}
          />

          <MediaFields
            core={coreController.core}
            patch={coreController.patchCore}
          />
        </div>

        <div className="flex max-sm:flex-col gap-4 mt-6">
          <button
            type="button"
            onClick={() => goBack({ fallbackHref: detailHref })}
            className="secondary-btn text-center"
          >
            {t("customs.form.backToDetail", "Back to detail")}
          </button>
          <button
            type="button"
            onClick={coreController.save}
            disabled={coreController.saving}
            className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {coreController.saving && <Loader className="animate-spin" size={16} />}
            {t("customs.form.saveChanges", "Save Changes")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditCustomFeature;
