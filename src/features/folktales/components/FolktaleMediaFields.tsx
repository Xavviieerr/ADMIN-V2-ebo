"use client";

import React from "react";
import { BaseInput, BaseTextArea, MultiInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleCoreDraft } from "../model/payload";
import type { FolktaleCoreErrors } from "../model/validation";
import { FolktaleImageField } from "./FolktaleMedia";

function Helper({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-gray-400 leading-relaxed">{children}</p>;
}

/**
 * Cover, tags, narrator and storyteller fields.
 *
 * Audio is hidden for now; the draft and payload still keep any existing audio
 * values so nothing is lost when it is re-enabled.
 */
const FolktaleMediaFields = ({
  core,
  patch,
  hideHeader = false,
}: {
  core: FolktaleCoreDraft;
  /** Kept for the hidden audio fields, which are restored with them. */
  errors?: FolktaleCoreErrors;
  patch: (values: Partial<FolktaleCoreDraft>) => void;
  hideHeader?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6 flex flex-col gap-8">
      {!hideHeader && (
        <div>
          <h3 className="font-medium text-lg">
            {t("folktales.form.mediaSection", "Media & credits")}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.form.mediaHint",
              "All fields on this screen are optional. Add at least a cover image if the story is going to the public reader.",
            )}
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
        <FolktaleImageField
          label={t("folktales.form.coverImage", "Cover image")}
          hint={t(
            "folktales.form.coverImageHint",
            "Landscape artwork works best. JPG or PNG, up to 500 KB. The image is previewed before it is uploaded.",
          )}
          value={core.coverImage}
          onChange={(url) => patch({ coverImage: url })}
        />

        <div className="flex flex-col gap-2">
          <MultiInput
            label={t("folktales.form.tags", "Tags")}
            values={core.tags}
            addValue={(value) => patch({ tags: [...core.tags, value] })}
            removeValue={(value) =>
              patch({ tags: core.tags.filter((tag) => tag !== value) })
            }
            placeholder={t(
              "folktales.form.tagsPlaceholder",
              "Type a tag and press Enter, e.g. animal, magic",
            )}
            selectedLabel={t("folktales.form.selectedTags", "Selected tags")}
          />
          <Helper>
            {t(
              "folktales.form.tagsHint",
              "Short keywords readers can search for: a place, a character, a theme or a festival. Tags are saved in lowercase.",
            )}
          </Helper>
        </div>
      </div>

      {/* Audio is temporarily hidden until upload support ships.
      <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.audioUrl", "Audio URL")}
            value={core.audioUrl}
            setValue={(value) => patch({ audioUrl: String(value) })}
            placeholder={t(
              "folktales.form.audioUrlPlaceholder",
              "https://example.com/audio/folktale.mp3",
            )}
          />
          <Helper>
            {t(
              "folktales.form.audioUrlHint",
              "Paste a direct link to the recording.",
            )}
          </Helper>
          <FormFieldError message={errors.audioUrl} />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.audioDuration", "Audio duration (seconds)")}
            value={core.audioDurationSeconds}
            setValue={(value) => patch({ audioDurationSeconds: String(value) })}
            placeholder={t("folktales.form.audioDurationPlaceholder", "e.g. 245")}
          />
          <Helper>
            {t(
              "folktales.form.audioDurationHint",
              "Optional. Used to show the length before playback. Enter whole seconds only.",
            )}
          </Helper>
          <FormFieldError message={errors.audioDurationSeconds} />
        </div>
      </div>
      */}

      <div className="border-t border-white/10 pt-6">
        <h4 className="font-medium">
          {t("folktales.form.storytellerSection", "Storyteller")}
        </h4>
        <p className="text-sm text-gray-400 mt-1 mb-4">
          {t(
            "folktales.form.storytellerHint",
            "The person who told this version of the story. Credit them here; use the source note above for books or archives.",
          )}
        </p>

        <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
          <div className="flex flex-col gap-2">
            <BaseInput
              label={t("folktales.form.storytellerName", "Storyteller name")}
              value={core.storytellerName}
              setValue={(value) => patch({ storytellerName: String(value) })}
              placeholder={t("folktales.form.storytellerNamePlaceholder", "Chief Example")}
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <BaseTextArea
              label={t("folktales.form.storytellerBio", "About the storyteller")}
              value={core.storytellerBio}
              setValue={(value) => patch({ storytellerBio: value })}
              placeholder={t(
                "folktales.form.storytellerBioPlaceholder",
                "John Doe is a storyteller.",
              )}
              rows={3}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 pt-6">
        <h4 className="font-medium">
          {t("folktales.form.narratorSection", "Narrator")}
        </h4>
        <p className="text-sm text-gray-400 mt-1 mb-4">
          {t(
            "folktales.form.narratorHint",
            "The person who narrates the spoken version, when different from the storyteller.",
          )}
        </p>

        <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
          <div className="flex flex-col gap-2">
            <BaseInput
              label={t("folktales.form.narratorName", "Narrator name")}
              value={core.narratorName}
              setValue={(value) => patch({ narratorName: String(value) })}
              placeholder={t("folktales.form.narratorNamePlaceholder", "John Doe")}
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <BaseTextArea
              label={t("folktales.form.narratorBio", "About the narrator")}
              value={core.narratorBio}
              setValue={(value) => patch({ narratorBio: value })}
              placeholder={t(
                "folktales.form.narratorBioPlaceholder",
                "John Doe is a narrator.",
              )}
              rows={3}
            />
          </div>
          <FolktaleImageField
            label={t("folktales.form.narratorImage", "Narrator photo")}
            hint={t(
              "folktales.form.narratorImageHint",
              "Optional portrait of the narrator. Square images display best.",
            )}
            value={core.narratorImage}
            onChange={(url) => patch({ narratorImage: url })}
            aspect="square"
          />
        </div>
      </div>
    </section>
  );
};

export default FolktaleMediaFields;
