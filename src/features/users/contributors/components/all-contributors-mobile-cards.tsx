"use client";

import Image from "next/image";
import { UsersRound } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getContributorScopeLabel } from "../../constants";
import type { Contributor } from "../../types";

type AllContributorsMobileCardsProps = {
  contributors: Contributor[];
  isFetching?: boolean;
  onOpen: (contributor: Contributor) => void;
};

const AllContributorsMobileCards = ({
  contributors,
  isFetching,
  onOpen,
}: AllContributorsMobileCardsProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="relative space-y-4 lg:hidden">
      {isFetching ? (
        <div className="absolute inset-0 z-10 flex items-start justify-center bg-[#18191f]/60 pt-16">
          <LoadingSpinner size="md" />
        </div>
      ) : null}

      {contributors.length > 0 ? (
        contributors.map((contributor) => (
          <button
            key={contributor.id}
            type="button"
            onClick={() => onOpen(contributor)}
            className="w-full space-y-3 rounded-lg border border-white/10 bg-[#1E1E1E] p-4 text-left transition-colors hover:bg-[#2a2a2a]/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Image
                  src={
                    contributor.user.profilePictureUrl || "/default-avatar.svg"
                  }
                  alt={`${contributor.user.firstName} ${contributor.user.lastName}`}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {contributor.user.firstName} {contributor.user.lastName}
                  </p>
                  <p className="truncate text-xs text-gray-400">
                    @{contributor.user.username}
                  </p>
                </div>
              </div>
              <StatusCard status={contributor.status} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-2 text-xs text-gray-400">
              <span>
                {t("common.scope", "Scope")}:{" "}
                <span className="text-gray-300">
                  {getContributorScopeLabel(contributor.scope, t)}
                </span>
              </span>
              <span>
                {t("common.expertise", "Expertise")}:{" "}
                <span className="text-gray-300">
                  {contributor.expertise || "—"}
                </span>
              </span>
            </div>
          </button>
        ))
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-white/10 bg-[#1E1E1E] p-12 text-center text-gray-400">
          <UsersRound className="h-8 w-8" />
          <p className="text-sm">
            {t("common.noContributorsFound", "No contributors found")}
          </p>
        </div>
      )}
    </div>
  );
};

export default AllContributorsMobileCards;
