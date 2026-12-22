"use client";

import React, { useRef } from "react";
import { Check, Plus, X } from "lucide-react";
import { BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  extractAnchors,
  findAnchorIssues,
  insertIllustrationAnchor,
  removeIllustrationAnchor,
} from "../model/validation";
import type { FolktaleCoreDraft, IllustrationDraft } from "../model/payload";
import { isIllustrationDraftTouched } from "../create/stage-status";
import FormFieldError from "./FormFieldError";

/**
 * Story body + moral with an illustration picker. Artwork is created one stage
 * earlier, so the writer inserts a picture at the caret instead of inventing
 * marker keys. Markers are still stored in the body — that is the contract the
 * backend validates on submit — but the syntax never reaches the admin.
 */
const FolktaleStoryFields = ({
  core,
  error,
  patch,
  illustrations = [],
  hideHeader = false,
}: {
  core: FolktaleCoreDraft;
  error?: string;
  patch: (values: Partial<FolktaleCoreDraft>) => void;
  illustrations?: IllustrationDraft[];
  hideHeader?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const anchors = extractAnchors(core.body);
  const activeIllustrations = illustrations.filter(isIllustrationDraftTouched);
  const issues = findAnchorIssues(
    core.body,
    activeIllustrations.map((item) => item.anchorKey),
  );
  const placedCount = activeIllustrations.filter((item) =>
    anchors.includes(item.anchorKey),
  ).length;
  const orphanMarkers = Array.from(new Set(issues.missingInIllustrations));

  const insert = (anchorKey: string) => {
    const caret = bodyRef.current?.selectionStart ?? core.body.length;
    patch({ body: insertIllustrationAnchor(core.body, anchorKey, caret) });
  };

  const remove = (anchorKey: string) => {
    patch({ body: removeIllustrationAnchor(core.body, anchorKey) });
  };

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
      {!hideHeader && (
        <div className="mb-6">
          <h3 className="font-medium text-lg">
            {t("folktales.form.storySection", "The story")}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.form.storyIntro",
              "Write the tale in full. Keep paragraphs short so the reader can follow the action on a phone.",
            )}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <BaseTextArea
          inputRef={bodyRef}
          label={t("folktales.form.body", "Story body *")}
          value={core.body}
          setValue={(value) => patch({ body: value })}
          placeholder={t(
            "folktales.form.bodyPlaceholder",
            "Once upon a time, in a village by the river…\n\n{{scene-1}}\n\nThe next morning…\n\n{{scene-2}}\n\nAnd that is why the story ends…",
          )}
          rows={16}
        />
        <p className="text-xs text-gray-400 leading-relaxed">
          {t(
            "folktales.form.bodyHint",
            "Minimum 50 characters. Place your cursor where you want the picture to appear, then click the illustration you want to add in the list below.",
          )}
        </p>
        <FormFieldError message={error} />
      </div>

      <div className="mt-6 rounded-lg border border-white/10 bg-base-bg-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-medium">
            {t("folktales.form.illustrationPickerTitle", "Illustrations")}
          </h4>
          <span className="text-xs text-gray-400">
            {t(
              "folktales.form.illustrationPickerCount",
              "{placed} of {total} placed in the story",
            )
              .replace("{placed}", String(placedCount))
              .replace("{total}", String(activeIllustrations.length))}
          </span>
        </div>

        {activeIllustrations.length === 0 ? (
          <p className="mt-3 text-xs text-gray-400">
            {t(
              "folktales.form.illustrationPickerEmpty",
              "No illustrations yet. Go back to the Illustrations step to upload artwork, then return here to place it.",
            )}
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {activeIllustrations.map((item, index) => {
              const placed = anchors.includes(item.anchorKey);
              return (
                <li
                  key={item.key}
                  className="flex items-center gap-3 rounded-md border border-white/10 bg-gray-txt-100 p-2"
                >
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded bg-black/30">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.altText || `Illustration ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-white">
                      {t("folktales.form.illustrationNumber", "Illustration")}{" "}
                      {index + 1}
                    </span>
                    <span className="block truncate text-xs text-gray-400">
                      {item.caption ||
                        t(
                          "folktales.form.illustrationNoCaption",
                          "No caption yet",
                        )}
                    </span>
                  </span>
                  {placed ? (
                    <button
                      type="button"
                      onClick={() => remove(item.anchorKey)}
                      className="flex shrink-0 items-center gap-1 rounded-md border border-white/15 px-2 py-1 text-xs text-gray-200 hover:bg-white/5"
                    >
                      <X size={13} />
                      {t("folktales.form.removeFromStory", "Remove from story")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => insert(item.anchorKey)}
                      className="flex shrink-0 items-center gap-1 rounded-md border border-base-green/40 px-2 py-1 text-xs text-base-green hover:bg-base-green/10"
                    >
                      <Plus size={13} />
                      {t("folktales.form.insertIntoStory", "Insert into story")}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {activeIllustrations.length > 0 &&
          placedCount < activeIllustrations.length && (
          <p className="mt-3 flex items-start gap-1 text-xs text-amber-300">
            <Check size={13} className="mt-0.5 shrink-0" />
            {t(
              "folktales.form.illustrationPickerIncomplete",
              "Every illustration must be placed before you continue.",
            )}
          </p>
        )}
      </div>

      {orphanMarkers.length > 0 && (
        <div
          role="status"
          className="mt-4 rounded-md border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200"
        >
          {t(
            "folktales.form.orphanMarkers",
            "The story uses pictures that are no longer in the illustration list. Add them back or remove them from the story.",
          )}
        </div>
      )}

      <div className="flex flex-col gap-2 mt-6">
        <BaseTextArea
          label={t("folktales.form.moral", "Moral or lesson")}
          value={core.moral}
          setValue={(value) => patch({ moral: value })}
          placeholder={t(
            "folktales.form.moralPlaceholder",
            "Cleverness without honesty eventually costs you your friends.",
          )}
          rows={3}
        />
        <p className="text-xs text-gray-400 leading-relaxed">
          {t(
            "folktales.form.moralHint",
            "Optional. State the lesson the storyteller intended, especially for animal fables and moral tales.",
          )}
        </p>
      </div>
    </section>
  );
};

export default FolktaleStoryFields;
