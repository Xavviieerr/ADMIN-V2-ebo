"use client";
import React, { useEffect, useRef, useState } from "react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAppBack, useOrigin, withOrigin } from "@/features/shared/navigation";
import type { NameFormDataType, SingleName } from "../model/types";
import { validateNameForm, VALIDATION_EN } from "../model/validation";
import { buildUpdatePayload } from "../model/payloads";
import { updateName } from "../api/names";
import { addTranslation, updateTranslation } from "../api/translations";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getNamesErrorMessage } from "../api/errors";
import EditNameDetails from "./edit-name-details";
import EditTranslations from "./edit-translations";
import EditNameComposition from "./edit-composition";
import EditOtherDetails from "./edit-other-details";
import {
  planTranslationChanges,
  reconcileCreatedTranslation,
  reconcileUpdatedTranslation,
  snapshotFromInput,
  snapshotFromNameTranslation,
  snapshotTranslations,
  upsertTranslationSnapshot,
  type ServerTranslationSnapshot,
} from "./translation-plan";

function serializeBaseSnapshot(formData: NameFormDataType): string {
  return JSON.stringify({ ...formData, translations: [] });
}

const EditNameForm = ({
  name,
  dialects,
}: {
  name: SingleName;
  dialects: { name: string; id: string }[];
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const goBack = useAppBack();

  const [formData, setFormData] = useState<NameFormDataType>({
    nameType: "given name",
    name: "",
    regionOfUse: "Agbarho",
    gender: "male",
    culturalSignificance: "",
    pronunciation: "",
    syllableCount: 1,
    nameComposition: [] as string[],

    translations: [] as {
      id: string;
      translation: string;
      notes: string;
    }[],

    abbreviations: [] as string[],

    notableBearers: [],
    alternativeSpellings: [],
    relatedNames: [],
    nicknames: [],
  });

  // Snapshots of the last hydrated/saved state. "Save Changes" persists both:
  // base fields via the main PATCH and translation diffs via their endpoints.
  // Each successful step updates its snapshot so retries stay honest.
  const savedBaseSnapshot = useRef<string>("");
  const serverTranslations = useRef<ServerTranslationSnapshot[]>([]);

  useEffect(() => {
    if (!name) return;

    const hydrated: NameFormDataType = {
      nameType: name.nameType,
      name: name.name,
      regionOfUse: name.regionOfUse,
      gender: name.gender,
      culturalSignificance: name.culturalSignificance,
      pronunciation: name.pronunciation,
      syllableCount: name.syllableCount,
      translations: (name.translations ?? []).map((translation) => ({
        id: translation.id,
        translation: translation.translatedMeaning,
        notes: translation.notes,
      })),

      abbreviations: name.abbreviations ?? [],

      notableBearers: name.notableBearers ?? [],
      alternativeSpellings: name.alternativeSpellings ?? [],
      relatedNames: name.relatedNames ?? [],
      nicknames: name.nicknames ?? [],
      nameComposition: name.nameComposition ?? [],
    };
    setFormData(hydrated);
    savedBaseSnapshot.current = serializeBaseSnapshot(hydrated);
    serverTranslations.current = snapshotTranslations(name.translations);
  }, [name]);

  const [loading, setLoading] = useState(false);

  const saveChanges = async () => {
    const submitted = formData;
    const baseChanged =
      serializeBaseSnapshot(submitted) !== savedBaseSnapshot.current;
    const plan = planTranslationChanges(
      submitted.translations,
      serverTranslations.current,
    );

    if (plan.removedServerIds.length > 0) {
      toast.error(
        t(
          "names.translation.unavailable",
          "Translation deletion is not available yet",
        ),
      );
      return;
    }

    if (!baseChanged && plan.operations.length === 0) {
      toast.info(t("names.moderation.noChanges", "No changes to save"));
      return;
    }

    setLoading(true);
    try {
      const token = tokenStorage.getAccessToken();
      let targetId = name.id;

      if (baseChanged) {
        // Main PATCH must never carry translations (verified 400) — enforced by
        // buildUpdatePayload's UpdateNameInput type.
        const updated = await updateName(
          name.id,
          buildUpdatePayload(submitted, name),
          token,
        );
        targetId = updated.id;
        savedBaseSnapshot.current = serializeBaseSnapshot(submitted);
      }

      for (const operation of plan.operations) {
        if (operation.type === "create") {
          const created = await addTranslation(
            targetId,
            operation.input,
            token,
          );
          serverTranslations.current = upsertTranslationSnapshot(
            serverTranslations.current,
            snapshotFromNameTranslation(created),
          );
          setFormData((prev) => ({
            ...prev,
            translations: reconcileCreatedTranslation(
              prev.translations,
              operation.localId,
              created,
            ),
          }));
        } else {
          const updated = await updateTranslation(
            targetId,
            operation.id,
            operation.input,
            token,
          );
          const serverMatch = (updated.translations ?? []).find(
            (item) => item.id === operation.id,
          );
          const snapshotEntry = serverMatch
            ? snapshotFromNameTranslation(serverMatch)
            : snapshotFromInput(operation.id, operation.input);
          serverTranslations.current = upsertTranslationSnapshot(
            serverTranslations.current,
            snapshotEntry,
          );
          setFormData((prev) => ({
            ...prev,
            translations: reconcileUpdatedTranslation(
              prev.translations,
              operation.id,
              updated,
              operation.input,
            ),
          }));
        }
      }

      toast.success(
        t("names.moderation.updatedSuccess", "Name updated successfully"),
      );
      router.replace(withOrigin(`/guonopedia/names/${targetId}`, origin));
    } catch (error) {
      toast.error(
        getNamesErrorMessage(
          error,
          t("common.anErrorOccurred", "An error occurred"),
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    const errors = validateNameForm(formData);
    if (errors.length > 0)
      return toast.error(t(errors[0], VALIDATION_EN[errors[0]] ?? errors[0]));
    void saveChanges();
  };

  return (
    <div className="dark-box px-4 w-full pb-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-white font-medium text-lg">
          {t("names.form.editTitle", "Edit Name")}
        </h2>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <button
            onClick={() =>
              goBack({
                fallbackHref: withOrigin(
                  `/guonopedia/names/${name.id}`,
                  origin,
                ),
              })
            }
            disabled={loading}
            className="secondary-btn font-medium disabled:opacity-50 disabled:cursor-not-allowed max-sm:flex-1"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="primary-btn font-medium disabled:opacity-50 disabled:cursor-not-allowed max-sm:flex-1"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t("common.dictionary.saveChanges", "Save Changes")
            )}
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 w-full gap-6 mt-8">
        <div className="flex flex-col w-full min-w-0 gap-5">
          <EditNameDetails
            formData={formData}
            setFormData={setFormData}
            dialects={dialects}
          />

          <EditNameComposition formData={formData} setFormData={setFormData} />
        </div>

        <div className="flex flex-col w-full min-w-0 gap-5">
          <EditTranslations
            formData={formData}
            setFormData={setFormData}
            saving={loading}
          />

          <EditOtherDetails formData={formData} setFormData={setFormData} />
        </div>
      </div>
    </div>
  );
};

export default EditNameForm;
