"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import RepeatSection from "../repeat-section";
import { useTimelineForm } from "./useTimelineForm";
import type { TimelineEvent } from "../../model/types";

/** Timeline composer + list. Owns its own draft state via `useTimelineForm`. */
const TimelineSection = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const form = useTimelineForm();

  return (
    <RepeatSection<TimelineEvent>
      title={t("figures.form.timelineTitle", "Timeline")}
      items={form.timeline}
      onChange={form.setTimeline}
      onEdit={form.edit}
      addLabel={
        form.editingIndex !== null ? t("common.update", "Update") : t("common.add", "Add")
      }
      emptyLabel={t("figures.detail.noTimeline", "No timeline events yet")}
      onAdd={form.add}
      validate={form.validate}
      renderForm={() => (
        <>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="tl-year">
                {t("figures.form.timelineYearLabel", "Year")}{" "}
                <span aria-hidden="true" className="text-red-400">
                  *
                </span>
              </label>
              <input
                id="tl-year"
                placeholder={t("figures.form.timelineYearPh", "e.g. 469 BC")}
                className="input"
                value={form.year}
                onChange={(e) => form.setYear(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="tl-title">
                {t("figures.form.timelineTitleLabel", "Title")}
              </label>
              <input
                id="tl-title"
                className="input"
                value={form.eventTitle}
                onChange={(e) => form.setEventTitle(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="tl-description">
              {t("figures.form.timelineDescriptionLabel", "Description")}
            </label>
            <textarea
              id="tl-description"
              className="input min-h-20 custom-scrollbar"
              value={form.description}
              onChange={(e) => form.setDescription(e.target.value)}
            />
          </div>

          {form.editingIndex !== null && (
            <div className="flex items-center gap-3">
              <button type="button" onClick={form.reset} className="secondary-btn w-fit">
                {t("common.cancel", "Cancel")}
              </button>
            </div>
          )}
        </>
      )}
      renderSummary={(event) => (
        <div className="flex flex-col gap-1">
          <p className="font-medium">{event.title || event.year}</p>
          <p className="text-xs text-gray-400">
            {event.year}
            {event.description ? ` · ${event.description}` : ""}
          </p>
        </div>
      )}
    />
  );
};

export default TimelineSection;
