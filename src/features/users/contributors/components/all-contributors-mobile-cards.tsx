"use client";

import Image from "next/image";
import { ChevronRight, UsersRound } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { Contributor } from "../../types";
import ContributorActionsMenu from "./contributor-actions-menu";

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
          <article
            key={contributor.id}
            className="w-full space-y-3 rounded-lg border border-white/10 bg-[#1E1E1E] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpen(contributor)}
                className="flex min-w-0 flex-1 basis-52 items-center gap-3 text-left"
              >
                <Image
                  src={
                    contributor.user.profilePictureUrl || "/default-avatar.svg"
                  }
                  alt={`${contributor.user.firstName} ${contributor.user.lastName}`}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {contributor.user.firstName} {contributor.user.lastName}
                  </p>
                  <p className="truncate text-xs text-gray-400">
                    @{contributor.user.username}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-gray-500" />
              </button>

              <div className="flex shrink-0 items-center gap-2 max-sm:ml-auto">
                <StatusCard status={contributor.status} />
                <ContributorActionsMenu
                  contributorId={contributor.id}
                  status={contributor.status}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-2 text-xs text-gray-400">
              <span>
                {t("common.expertise", "Expertise")}:{" "}
                <span className="text-gray-300">
                  {contributor.expertise || "—"}
                </span>
              </span>
            </div>
          </article>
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
