"use client";

import React from "react";
import { X } from "lucide-react";
import ModalLayout from "@/features/shared/modal-layout";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ClassApplication } from "../model/types";
import { classGoalsLabels, classOptionLabel, formatDateTime } from "../model/format";
import ClassStatusBadge from "./ClassStatusBadge";
import ClassStatusForm from "./ClassStatusForm";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-b border-white/5 py-2 last:border-0 sm:flex-row sm:items-start sm:gap-4">
      <span className="min-w-0 break-words text-sm text-gray-400 sm:w-44 sm:shrink-0">
        {label}
      </span>
      <span className="min-w-0 flex-1 break-words whitespace-pre-wrap text-sm text-gray-100">
        {children}
      </span>
    </div>
  );
}

const ClassApplicationDetailPanel = ({
  application,
  onClose,
  onUpdated,
}: {
  application: ClassApplication;
  onClose: () => void;
  onUpdated: (updated: ClassApplication) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const empty = "—";

  return (
    <ModalLayout size="3xl" onClose={onClose}>
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm text-gray-400">
              {t("classes.detail.title", "Application details")}
            </p>
            <h2 className="mt-1 break-words whitespace-normal text-xl font-semibold md:text-2xl">
              {application.fullName || application.referenceNumber}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ClassStatusBadge status={application.status} />
              {application.referenceNumber && (
                <span className="text-xs text-gray-400">
                  {application.referenceNumber}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 text-gray-400 transition-colors hover:text-white"
            aria-label={t("classes.detail.close", "Close class application")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="rounded-md bg-white/[0.03] px-4 py-4">
            <h3 className="mb-2 text-base font-medium">
              {t("classes.fields.applicant", "Applicant")}
            </h3>
            <Row label={t("classes.fields.fullName", "Full name")}>
              {application.fullName || empty}
            </Row>
            <Row label={t("classes.fields.reference", "Reference")}>
              {application.referenceNumber || empty}
            </Row>
            <Row label={t("common.email", "Email")}>
              {application.email || empty}
            </Row>
            <Row label={t("classes.fields.whatsappPhone", "WhatsApp phone")}>
              {application.whatsappPhone || empty}
            </Row>
            <Row label={t("classes.fields.basedIn", "Based in")}>
              {application.basedIn || empty}
            </Row>
          </section>

          <section className="rounded-md bg-white/[0.03] px-4 py-4">
            <h3 className="mb-2 text-base font-medium">
              {t("classes.fields.submittedAt", "Submitted")}
            </h3>
            <Row label={t("classes.fields.submittedAt", "Submitted")}>
              {formatDateTime(application.createdAt)}
            </Row>
            <Row label={t("classes.fields.contactedAt", "Contacted")}>
              {formatDateTime(application.contactedAt)}
            </Row>
            <Row label={t("classes.fields.placementTestAt", "Placement test")}>
              {formatDateTime(application.placementTestAt)}
            </Row>
            <Row label={t("common.lastUpdated", "Last Updated")}>
              {formatDateTime(application.updatedAt)}
            </Row>
          </section>
        </div>

        <section className="rounded-md bg-white/[0.03] px-4 py-4">
          <h3 className="mb-2 text-base font-medium">
            {t("classes.fields.packageInterest", "Package interest")}
          </h3>
          <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
            <Row label={t("classes.fields.whoFor", "Who is this for")}>
              {classOptionLabel("whoFor", application.whoFor, t)}
            </Row>
            <Row label={t("classes.fields.urhoboLevel", "Urhobo level")}>
              {classOptionLabel("urhoboLevel", application.urhoboLevel, t)}
            </Row>
            <Row label={t("classes.fields.goals", "Goals")}>
              {classGoalsLabels(application.goals, t)}
            </Row>
            <Row label={t("common.dialect", "Dialect")}>
              {classOptionLabel("dialect", application.dialect, t)}
            </Row>
            <Row label={t("classes.fields.dialectOther", "Other dialect")}>
              {application.dialectOther || empty}
            </Row>
            <Row
              label={t(
                "classes.fields.preferredSessionTime",
                "Preferred session time",
              )}
            >
              {classOptionLabel(
                "preferredSessionTime",
                application.preferredSessionTime,
                t,
              )}
            </Row>
            <Row label={t("classes.fields.packageInterest", "Package interest")}>
              {classOptionLabel("packageInterest", application.packageInterest, t)}
            </Row>
            <Row label={t("classes.fields.minutesPerDay", "Minutes per day")}>
              {Number.isFinite(application.minutesPerDay)
                ? String(application.minutesPerDay)
                : empty}
            </Row>
            <Row label={t("classes.fields.coachStyle", "Coach style")}>
              {classOptionLabel("coachStyle", application.coachStyle, t)}
            </Row>
            <Row label={t("classes.fields.message", "Message")}>
              {application.message || empty}
            </Row>
          </div>
        </section>

        <section className="rounded-md bg-white/[0.03] px-4 py-4">
          <ClassStatusForm
            key={application.id}
            application={application}
            onUpdated={onUpdated}
          />
        </section>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="secondary-btn"
          >
            {t("common.close", "Close")}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ClassApplicationDetailPanel;
