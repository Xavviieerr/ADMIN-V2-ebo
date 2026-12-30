"use client";

import { ErrorWidget, GoBackButton } from "@/features/shared";
import React from "react";
import { useAppBack, useOrigin, withOrigin } from "@/features/shared/navigation";
import { Loader } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FigureDetail } from "../model/types";
import { figureDetailHref } from "../model/routes";
import FigureIdentityCard from "./FigureIdentityCard";
import FigureLifeDetailsCard from "./FigureLifeDetailsCard";
import { useEditFigureForm } from "./useEditFigureForm";

// Edit workspace for the figure record, laid out like the places editor: a
// header with the primary Save action, a shared error banner, and two
// yellow-dot cards. Only fields the backend accepts through PATCH are sent;
// blank optionals are omitted rather than nulled.
const EditFigureFeature: React.FC<{ initial: FigureDetail }> = ({ initial }) => {
  const origin = useOrigin();
  const goBack = useAppBack();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const controller = useEditFigureForm(initial);
  const { saving, error, clearError, save } = controller;
  const detailHref = withOrigin(figureDetailHref(initial.id), origin);

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white pb-20">
      <GoBackButton fallbackHref={detailHref} />

      <div className="dark-box w-full">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-white font-medium text-lg">
            {t("figures.form.editTitle", "Edit Figure")}
          </h2>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {saving && <Loader className="animate-spin" size={16} />}
            {t("figures.form.saveChanges", "Save Changes")}
          </button>
        </div>

        <ErrorWidget message={error} action={clearError} />

        <div className="grid md:grid-cols-2 grid-cols-1 w-full gap-6 mt-8">
          <FigureIdentityCard controller={controller} />
          <FigureLifeDetailsCard controller={controller} />
        </div>

        <div className="flex max-sm:flex-col gap-4 mt-6">
          <button type="button" onClick={() => goBack({ fallbackHref: detailHref })} className="secondary-btn">
            {t("common.cancel", "Cancel")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditFigureFeature;
