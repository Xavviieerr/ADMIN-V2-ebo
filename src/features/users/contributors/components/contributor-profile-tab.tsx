"use client";

import moment from "moment";
import type { ReactNode } from "react";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getContributorScopeLabel } from "../../constants";
import type { Contributor } from "../../types";

type ContributorProfileTabProps = {
  contributor: Contributor;
};

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="min-w-0">
    <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    <div className="mt-1 break-words text-sm text-white">{value}</div>
  </div>
);

const formatDate = (value?: string | null) =>
  value ? moment(value).format("DD/MM/YYYY") : "—";

const ContributorProfileTab = ({ contributor }: ContributorProfileTabProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="dark-box flex flex-col gap-5 p-6">
        <h2 className="text-lg font-semibold text-white">
          {t("common.personalInfo", "Personal Information")}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label={t("common.firstName", "First Name")}
            value={contributor.user.firstName || "—"}
          />
          <Field
            label={t("common.surname", "Surname")}
            value={contributor.user.lastName || "—"}
          />
          <Field
            label={t("common.username", "Username")}
            value={`@${contributor.user.username}`}
          />
          <Field
            label={t("common.email", "Email")}
            value={
              <span className="lowercase">{contributor.user.email || "—"}</span>
            }
          />
          <Field
            label={t("common.roleLabel", "Role")}
            value={
              <span className="capitalize">
                {(contributor.user.role ?? "contributor").replace(/_/g, " ")}
              </span>
            }
          />
          <Field
            label={t("common.joinedDate", "Joined Date")}
            value={formatDate(contributor.createdAt)}
          />
        </div>
      </section>

      <section className="dark-box flex flex-col gap-5 p-6">
        <h2 className="text-lg font-semibold text-white">
          {t("common.contributorDetails", "Contributor Details")}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label={t("common.status")}
            value={<StatusCard status={contributor.status} />}
          />
          <Field
            label={t("common.scope", "Scope")}
            value={getContributorScopeLabel(contributor.scope, t)}
          />
          <Field
            label={t("common.expertise", "Expertise")}
            value={contributor.expertise || "—"}
          />
          <Field
            label={t("common.approvalDate", "Approval Date")}
            value={formatDate(contributor.approvedAt)}
          />
          <Field
            label={t("common.submissions", "Submissions")}
            value={contributor.submissionCount ?? 0}
          />
          <Field
            label={t("common.approved", "Approved")}
            value={contributor.approvedCount ?? 0}
          />
        </div>

        {contributor.suspensionReason ? (
          <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
            <p className="text-xs uppercase tracking-wide text-yellow-400">
              {t("common.suspensionReason", "Suspension Reason")}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-300">
              {contributor.suspensionReason}
            </p>
          </div>
        ) : null}
      </section>

      <section className="dark-box flex flex-col gap-3 p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold text-white">
          {t("common.applicationNote", "Application Note")}
        </h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
          {contributor.applicationNote || "—"}
        </p>
      </section>
    </div>
  );
};

export default ContributorProfileTab;
