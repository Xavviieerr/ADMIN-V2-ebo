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
import type { FolktaleDetail } from "../model/types";
import {
  folktaleDetailHref,
  isFolktaleContentLocked,
} from "../model/constants";
import FolktaleBasicFields from "../components/FolktaleBasicFields";
import FolktaleStoryFields from "../components/FolktaleStoryFields";
import FolktaleMediaFields from "../components/FolktaleMediaFields";
import { illustrationDraftFrom } from "../model/payload";
import { useEditFolktaleForm } from "../hooks/useFolktaleForm";
import type { ProvinceOption } from "@/features/shared/utils/provinces";

const EditFolktaleFeature: React.FC<{
  initial: FolktaleDetail;
  regions?: ProvinceOption[];
  regionsLoadError?: string | null;
}> = ({ initial, regions = [], regionsLoadError = null }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const goBack = useAppBack();
  const coreController = useEditFolktaleForm(initial);
  const detailHref = withOrigin(folktaleDetailHref(initial.id), origin);
  const locked = isFolktaleContentLocked(initial.status);

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white pb-20">
      <GoBackButton fallbackHref={detailHref} />

      <div className="dark-box w-full">
        <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
          <div className="flex flex-col gap-1">
            <h2 className="text-white font-medium text-lg">
              {t("folktales.form.editTitle", "Edit folktale")}
            </h2>
            <p className="text-sm text-gray-400">
              {t(
                "folktales.form.editHint",
                "Core details, story text and media are saved together. Illustrations, characters and glossary terms are managed on the detail page.",
              )}
            </p>
            {coreController.dirty && (
              <span className="text-xs text-amber-300">
                {t("folktales.form.unsavedChanges", "Unsaved changes")}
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
            {t("folktales.form.saveChanges", "Save changes")}
          </button>
        </div>

        <ErrorWidget
          message={coreController.formError}
          action={coreController.clearFormError}
        />

        {locked && (
          <div
            role="note"
            className="mt-6 rounded-lg border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-200"
          >
            <p className="font-medium mb-1">
              {t(
                "folktales.form.lockedTitle",
                "This folktale is live or archived",
              )}
            </p>
            <p>
              {t(
                "folktales.form.lockedHint",
                "You can still correct the title, summary, story text, cover and credits below. Those changes go live immediately, so review them carefully. Illustrations, characters and glossary terms stay locked until the folktale is returned to draft.",
              )}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-6 mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-white/10 bg-gray-txt-100 p-4">
            <p className="text-sm text-gray-300">
              {t(
                "folktales.form.manageContentHint",
                "Illustrations, characters and glossary terms are managed from the detail page. Each item saves independently.",
              )}
            </p>
            <Link href={detailHref} className="secondary-btn text-center shrink-0">
              {t("folktales.form.manageContent", "Manage nested content")}
            </Link>
          </div>

          <FolktaleBasicFields
            core={coreController.core}
            errors={coreController.errors}
            patch={coreController.patchCore}
            regions={regions}
            regionsLoadError={regionsLoadError}
          />

          <FolktaleStoryFields
            core={coreController.core}
            error={coreController.bodyError}
            patch={coreController.patchCore}
            illustrations={initial.illustrations.map(illustrationDraftFrom)}
          />

          <FolktaleMediaFields
            core={coreController.core}
            errors={coreController.errors}
            patch={coreController.patchCore}
          />
        </div>

        <div className="flex max-sm:flex-col gap-4 mt-6">
          <button
            type="button"
            onClick={() => goBack({ fallbackHref: detailHref })}
            className="secondary-btn text-center"
          >
            {t("folktales.form.backToDetail", "Back to detail")}
          </button>
          <button
            type="button"
            onClick={coreController.save}
            disabled={coreController.saving}
            className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {coreController.saving && <Loader className="animate-spin" size={16} />}
            {t("folktales.form.saveChanges", "Save changes")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditFolktaleFeature;
