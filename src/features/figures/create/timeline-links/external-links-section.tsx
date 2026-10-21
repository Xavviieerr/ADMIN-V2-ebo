"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import RepeatSection from "../repeat-section";
import DateField from "../date-field";
import { useLinkForm } from "./useLinkForm";
import { FIGURE_LINK_TYPE_OPTIONS } from "./link-type-options";
import type { FigureExternalLink } from "../../model/types";

/** External-links composer + list. Owns its own draft state via `useLinkForm`. */
const ExternalLinksSection = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const form = useLinkForm();

  return (
    <RepeatSection<FigureExternalLink>
      title={t("figures.form.linksTitle", "External links")}
      items={form.links}
      onChange={form.setLinks}
      onEdit={form.edit}
      addLabel={
        form.editingIndex !== null ? t("common.update", "Update") : t("common.add", "Add")
      }
      emptyLabel={t("figures.detail.noLinks", "No external links yet")}
      onAdd={form.add}
      validate={form.validate}
      renderForm={() => (
        <>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="lk-title">
                {t("figures.form.linkTitleLabel", "Title")}{" "}
                <span aria-hidden="true" className="text-red-400">
                  *
                </span>
              </label>
              <input
                id="lk-title"
                className="input"
                value={form.linkTitle}
                onChange={(e) => form.setLinkTitle(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="lk-type">{t("figures.form.linkTypeLabel", "Type")}</label>
              <select
                id="lk-type"
                className="input h-12"
                value={form.linkType}
                onChange={(e) => form.setLinkType(e.target.value)}
              >
                {FIGURE_LINK_TYPE_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="text-white bg-secondary-bg"
                  >
                    {t(option.labelKey, option.label)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="lk-url">{t("figures.form.linkUrlLabel", "URL")}</label>
              <input
                id="lk-url"
                placeholder="https://…"
                className="input"
                value={form.linkUrl}
                onChange={(e) => form.setLinkUrl(e.target.value)}
              />
            </div>

            <DateField
              id="lk-date"
              label={t("figures.form.linkDateLabel", "Date")}
              value={form.linkDate}
              onChange={form.setLinkDate}
              t={t}
            />
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="lk-source">
                {t("figures.form.linkLabelSource", "Source")}
              </label>
              <input
                id="lk-source"
                className="input"
                value={form.linkSource}
                onChange={(e) => form.setLinkSource(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="lk-creator">
                {t("figures.form.linkLabelCreator", "Creator")}
              </label>
              <input
                id="lk-creator"
                className="input"
                value={form.linkCreator}
                onChange={(e) => form.setLinkCreator(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="lk-description">
              {t("figures.form.linkLabelDescription", "Description")}
            </label>
            <input
              id="lk-description"
              className="input"
              value={form.linkDescription}
              onChange={(e) => form.setLinkDescription(e.target.value)}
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
      renderSummary={(link) => (
        <div className="flex flex-col gap-1">
          <p className="font-medium">{link.title}</p>
          <p className="text-xs text-gray-400">{link.url ?? link.type}</p>
        </div>
      )}
    />
  );
};

export default ExternalLinksSection;
