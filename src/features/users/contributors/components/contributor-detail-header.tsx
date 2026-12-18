"use client";

import Image from "next/image";
import { StatusCard } from "@/features/shared";
import type { Contributor } from "../../types";
import ContributorActionsMenu from "./contributor-actions-menu";

type ContributorDetailHeaderProps = {
  contributor: Contributor;
};

const ContributorDetailHeader = ({
  contributor,
}: ContributorDetailHeaderProps) => {
  const fullName = `${contributor.user.firstName} ${contributor.user.lastName}`.trim();

  return (
    <div className="dark-box mb-8 rounded-xl p-4 py-5 sm:p-6 md:px-8 md:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <Image
            src={contributor.user.profilePictureUrl || "/default-avatar.svg"}
            alt={fullName || contributor.user.username}
            width={88}
            height={88}
            className="h-16 w-16 shrink-0 rounded-full object-cover border-2 border-primary-bg sm:h-20 sm:w-20 md:h-24 md:w-24"
          />
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-xl font-semibold text-white sm:text-2xl">
              {fullName || contributor.user.username}
            </h1>
            <p className="mt-1 break-words text-sm text-gray-400">
              @{contributor.user.username}
            </p>
            {contributor.user.email ? (
              <p className="break-all text-sm lowercase text-gray-500">
                {contributor.user.email}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusCard status={contributor.status} size="md" />
            </div>
          </div>
        </div>

        <div className="shrink-0 self-start">
          <ContributorActionsMenu
            contributorId={contributor.id}
            status={contributor.status}
          />
        </div>
      </div>
    </div>
  );
};

export default ContributorDetailHeader;
