"use client";

import Image from "next/image";
import { StatusCard } from "@/features/shared";
import { getContributorScopeLabel } from "../../constants";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { Contributor } from "../../types";

type ContributorDetailHeaderProps = {
  contributor: Contributor;
};

const ContributorDetailHeader = ({
  contributor,
}: ContributorDetailHeaderProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const fullName = `${contributor.user.firstName} ${contributor.user.lastName}`.trim();

  return (
    <div className="dark-box mb-8 rounded-xl px-6 py-6 md:px-8 md:py-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Image
            src={contributor.user.profilePictureUrl || "/default-avatar.svg"}
            alt={fullName || contributor.user.username}
            width={88}
            height={88}
            className="h-20 w-20 shrink-0 rounded-full object-cover border-2 border-primary-bg md:h-24 md:w-24"
          />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold text-white">
              {fullName || contributor.user.username}
            </h1>
            <p className="mt-1 truncate text-sm text-gray-400">
              @{contributor.user.username}
            </p>
            {contributor.user.email ? (
              <p className="truncate text-sm lowercase text-gray-500">
                {contributor.user.email}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusCard status={contributor.status} size="md" />
              <span className="text-xs text-gray-500">
                {t("common.scope", "Scope")}:{" "}
                {getContributorScopeLabel(contributor.scope, t)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributorDetailHeader;
