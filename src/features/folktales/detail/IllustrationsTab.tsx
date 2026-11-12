"use client";

import React, { useState } from "react";
import { Loader, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { BaseInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getFolktalesErrorMessage } from "../api/errors";
import {
  buildIllustrationCreatePayload,
  buildIllustrationUpdatePayload,
  emptyIllustrationDraft,
  illustrationFieldsFrom,
  type IllustrationFields,
} from "../model/payload";
import type {
  FolktaleDetail,
  FolktaleIllustration,
} from "../model/types";
import {
  FOLKTALE_VALIDATION_EN,
  validateIllustration,
} from "../model/validation";
import { isFolktaleContentLocked } from "../model/constants";
import type { FolktaleSectionsController } from "../hooks/useFolktaleSections";
import { FolktaleImageField } from "../components/FolktaleMedia";
import FormFieldError from "../components/FormFieldError";

function IllustrationForm({
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial?: IllustrationFields;
  submitLabel: string;
  onSave: (initial: IllustrationFields | null, fields: IllustrationFields) => Promise<void>;
  onCancel: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [fields, setFields] = useState<IllustrationFields>(
    initial ?? emptyIllustrationDraft(),
  );
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const patch = (values: Partial<IllustrationFields>) => {
    setFields((current) => ({ ...current, ...values }));
    setError(undefined);
  };

  const handleSave = async () => {
    const key = validateIllustration(fields);
    if (key) {
      setError(key);
      toast.error(t(key, FOLKTALE_VALIDATION_EN[key] ?? key));
      return;
    }
    setSaving(true);
    try {
      await onSave(initial ?? null, fields);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/15 bg-gray-txt-100 p-4 flex flex-col gap-4">
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
        <FolktaleImageField
          label={t("folktales.form.illustrationImage", "Image *")}
          hint={t(
            "folktales.form.illustrationImageHint",
            "Upload the artwork that should appear at this point in the story.",
          )}
          value={fields.imageUrl}
          onChange={(url) => patch({ imageUrl: url })}
        />

        <div className="flex flex-col gap-4">
          <FormFieldError message={error} />

          <BaseInput
            label={t("folktales.form.illustrationAlt", "Alt text")}
            value={fields.altText}
            setValue={(value) => patch({ altText: String(value) })}
            placeholder={t(
              "folktales.form.illustrationAltPlaceholder",
              "Describe the image for screen readers",
            )}
          />

          <BaseInput
            label={t("folktales.form.illustrationCaption", "Caption")}
            value={fields.caption}
            setValue={(value) => patch({ caption: String(value) })}
            placeholder={t(
              "folktales.form.illustrationCaptionPlaceholder",
              "e.g. The rabbit waits by the well",
            )}
          />

          <BaseInput
            label={t("folktales.form.illustrator", "Illustrator credit")}
            value={fields.illustrator}
            setValue={(value) => patch({ illustrator: String(value) })}
            placeholder={t("folktales.form.illustratorPlaceholder", "Name of the artist")}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 max-sm:flex-col">
        <button type="button" onClick={onCancel} className="secondary-btn">
          {t("common.cancel", "Cancel")}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="primary-btn flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader size={16} className="animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </div>
  );
}

function IllustrationCard({
  item,
  canEdit,
  onEdit,
  onDelete,
}: {
  item: FolktaleIllustration;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex gap-4 max-sm:flex-col">
      <a
        href={item.imageUrl}
        target="_blank"
        rel="noreferrer"
        className="h-28 w-40 max-sm:w-full shrink-0 rounded-md overflow-hidden bg-black/30"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.altText || item.caption || t("folktales.form.illustrationImage", "Illustration")}
          className="h-full w-full object-cover"
        />
      </a>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <p className="text-sm font-medium">
          {item.caption ||
            t("folktales.detail.untitledIllustration", "Untitled illustration")}
        </p>
        {item.altText && (
          <p className="text-xs text-gray-400 line-clamp-2">{item.altText}</p>
        )}
        {item.illustrator && (
          <p className="text-xs text-gray-500">
            {t("folktales.detail.illustratedBy", "Illustration by")} {item.illustrator}
          </p>
        )}
      </div>

      {canEdit && (
        <div className="flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="text-sm text-gray-200 hover:text-white flex items-center gap-1"
          >
            <Pencil size={15} /> {t("common.edit", "Edit")}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1"
          >
            <Trash2 size={15} /> {t("common.delete", "Delete")}
          </button>
        </div>
      )}
    </div>
  );
}

const IllustrationsTab = ({
  data,
  controller,
  canEdit,
}: {
  data: FolktaleDetail;
  controller: FolktaleSectionsController;
  canEdit: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const locked = !canEdit || isFolktaleContentLocked(data.status);
  const items = [...data.illustrations].sort((a, b) => a.order - b.order);

  const saveNew = async (
    _initial: IllustrationFields | null,
    fields: IllustrationFields,
  ) => {
    try {
      await controller.addIllustration(
        buildIllustrationCreatePayload(fields, items.length + 1),
      );
      toast.success(t("folktales.detail.illustrationAdded", "Illustration added"));
      setAdding(false);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.illustrationAddFailed", "Failed to add illustration"),
        ),
      );
    }
  };

  const saveExisting = async (
    illustration: FolktaleIllustration,
    initial: IllustrationFields | null,
    fields: IllustrationFields,
  ) => {
    if (!initial) return;
    try {
      const payload = buildIllustrationUpdatePayload(initial, fields);
      if (Object.keys(payload).length === 0) {
        toast.info(t("folktales.form.noChanges", "No changes to save"));
        return;
      }
      await controller.updateIllustration(illustration.id, payload);
      toast.success(t("folktales.detail.illustrationUpdated", "Illustration updated"));
      setEditingId(null);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.illustrationUpdateFailed", "Failed to update illustration"),
        ),
      );
    }
  };

  const handleDelete = async (illustration: FolktaleIllustration) => {
    setDeletingId(illustration.id);
    try {
      await controller.removeIllustration(illustration.id);
      toast.success(t("folktales.detail.illustrationDeleted", "Illustration deleted"));
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.illustrationDeleteFailed", "Failed to delete illustration"),
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="font-medium text-lg">
            {t("folktales.detail.illustrationsHeading", "Illustrations")} ({items.length})
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.detail.illustrationsHint",
              "Artwork shown inside the story. Place each picture in the story from the edit page.",
            )}
          </p>
        </div>
        {!locked && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addIllustration", "Add illustration")}
          </button>
        )}
      </div>

      {locked && (
        <p className="text-xs text-[#ffe6b0]">
          {t(
            "folktales.detail.contentLocked",
            "Illustrations cannot be changed while this folktale is approved or archived.",
          )}
        </p>
      )}

      {adding && (
        <IllustrationForm
          submitLabel={t("folktales.form.addIllustration", "Add illustration")}
          onSave={saveNew}
          onCancel={() => setAdding(false)}
        />
      )}

      {items.length === 0 && !adding ? (
        <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
          {t("folktales.detail.noIllustrations", "No illustrations attached yet.")}
        </div>
      ) : (
        items.map((item) =>
          editingId === item.id ? (
            <div key={item.id} className="flex flex-col gap-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                >
                  <X size={13} /> {t("common.cancel", "Cancel")}
                </button>
              </div>
              <IllustrationForm
                initial={illustrationFieldsFrom(item)}
                submitLabel={t("folktales.form.saveChanges", "Save changes")}
                onSave={(initial, fields) => saveExisting(item, initial, fields)}
                onCancel={() => setEditingId(null)}
              />
            </div>
          ) : (
            <IllustrationCard
              key={item.id}
              item={item}
              canEdit={!locked}
              onEdit={() => setEditingId(item.id)}
              onDelete={() => handleDelete(item)}
            />
          ),
        )
      )}

      {deletingId && (
        <p className="text-xs text-gray-400" role="status">
          {t("folktales.detail.deleting", "Deleting…")}
        </p>
      )}
    </section>
  );
};

export default IllustrationsTab;
