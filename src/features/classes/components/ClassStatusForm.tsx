"use client";

import React from "react";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { useId } from "react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { CLASS_PERMISSIONS } from "@/types/permissions";
import { updateClassApplicationStatus } from "../api/applications";
import { getClassesErrorMessage } from "../api/errors";
import {
  CLASS_APPLICATION_STATUSES,
  CLASS_STATUS_LABEL_KEYS,
  isClassApplicationStatus,
  type ClassApplicationStatus,
} from "../model/constants";
import type { ClassApplication } from "../model/types";

const ClassStatusForm = ({
  application,
  onUpdated,
}: {
  application: ClassApplication;
  onUpdated: (updated: ClassApplication) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(CLASS_PERMISSIONS.edit);
  const fieldId = useId();
  const [status, setStatus] = React.useState<ClassApplicationStatus>(
    isClassApplicationStatus(application.status) ? application.status : "applied",
  );
  const [assignedCoach, setAssignedCoach] = React.useState(
    application.assignedCoach ?? "",
  );
  const [internalNotes, setInternalNotes] = React.useState(
    application.internalNotes ?? "",
  );
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canEdit) return;
    const trimmedCoach = assignedCoach.trim();
    const trimmedNotes = internalNotes.trim();
    setSaving(true);
    setError(null);

    try {
      const result = await updateClassApplicationStatus(
        application.id,
        {
          status,
          assignedCoach: trimmedCoach,
          internalNotes: trimmedNotes,
        },
        tokenStorage.getAccessToken(),
      );

      const updated: ClassApplication = {
        ...application,
        ...(result ?? {}),
        status: result?.status ?? status,
        assignedCoach:
          result?.assignedCoach !== undefined
            ? result.assignedCoach
            : trimmedCoach || null,
        internalNotes:
          result?.internalNotes !== undefined
            ? result.internalNotes
            : trimmedNotes || null,
      };

      setAssignedCoach(updated.assignedCoach ?? "");
      setInternalNotes(updated.internalNotes ?? "");
      onUpdated(updated);
      toast.success(
        t("classes.detail.updateSuccess", "Application updated."),
      );
    } catch (submitError) {
      const message = getClassesErrorMessage(
        submitError,
        t(
          "classes.detail.updateFailed",
          "Couldn't update application. Please try again.",
        ),
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h3 className="text-base font-medium">
        {t("classes.detail.updateHeading", "Update application")}
      </h3>

      {!canEdit && (
        <p className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-300">
          {t(
            "classes.detail.readOnly",
            "You have read-only access to class applications.",
          )}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label htmlFor={`${fieldId}-status`} className="flex flex-col gap-2 text-sm">
          <span>{t("common.status", "Status")}</span>
          <select
            id={`${fieldId}-status`}
            className="input"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ClassApplicationStatus)
            }
            disabled={saving || !canEdit}
          >
            {CLASS_APPLICATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {t(CLASS_STATUS_LABEL_KEYS[item], item.replace(/_/g, " "))}
              </option>
            ))}
          </select>
        </label>

        <label
          htmlFor={`${fieldId}-coach`}
          className="flex flex-col gap-2 text-sm"
        >
          <span>{t("classes.fields.assignedCoach", "Assigned coach")}</span>
          <input
            id={`${fieldId}-coach`}
            type="text"
            className="input"
            value={assignedCoach}
            onChange={(event) => setAssignedCoach(event.target.value)}
            placeholder={t(
              "classes.detail.assignedCoachPlaceholder",
              "Enter coach name",
            )}
            disabled={saving || !canEdit}
          />
        </label>
      </div>

      <label htmlFor={`${fieldId}-notes`} className="flex flex-col gap-2 text-sm">
        <span>{t("classes.fields.internalNotes", "Internal notes")}</span>
        <textarea
          id={`${fieldId}-notes`}
          rows={4}
          className="input resize-y"
          value={internalNotes}
          onChange={(event) => setInternalNotes(event.target.value)}
          placeholder={t(
            "classes.detail.internalNotesPlaceholder",
            "Add internal notes...",
          )}
          disabled={saving || !canEdit}
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      {canEdit && (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="primary-btn flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader className="h-4 w-4 animate-spin" />}
            {t("classes.detail.save", "Save changes")}
          </button>
        </div>
      )}
    </form>
  );
};

export default ClassStatusForm;
