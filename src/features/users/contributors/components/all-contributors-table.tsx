"use client";

import Image from "next/image";
import moment from "moment";
import { ChevronRight, UsersRound } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getContributorScopeLabel } from "../../constants";
import type { Contributor } from "../../types";

type AllContributorsTableProps = {
  contributors: Contributor[];
  isFetching?: boolean;
  onOpen: (contributor: Contributor) => void;
};

const AllContributorsTable = ({
  contributors,
  isFetching,
  onOpen,
}: AllContributorsTableProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="relative hidden overflow-hidden rounded bg-[#1E1E1E] lg:block">
      {isFetching ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#1E1E1E]/60">
          <LoadingSpinner size="md" />
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <caption className="sr-only">
            {t("common.allContributors", "All Contributors")}
          </caption>
          <thead className="border-b border-white/10 bg-gray-txt-100 text-sm font-medium">
            <tr>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("common.contributor", "Contributor")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("common.scope", "Scope")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("common.expertise", "Expertise")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("common.status")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("common.joinedDate", "Joined Date")}
              </th>
              <th scope="col" className="p-5 text-right font-medium text-white">
                {t("common.actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {contributors.length > 0 ? (
              contributors.map((contributor) => (
                <tr
                  key={contributor.id}
                  tabIndex={0}
                  onClick={() => onOpen(contributor)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpen(contributor);
                    }
                  }}
                  className="cursor-pointer transition-colors hover:bg-[#2a2a2a]/50"
                >
                  <td className="px-4 py-3 xl:px-6 xl:py-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={
                          contributor.user.profilePictureUrl ||
                          "/default-avatar.svg"
                        }
                        alt={`${contributor.user.firstName} ${contributor.user.lastName}`}
                        width={36}
                        height={36}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {contributor.user.firstName}{" "}
                          {contributor.user.lastName}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                          @{contributor.user.username}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300 xl:px-6 xl:py-4">
                    {getContributorScopeLabel(contributor.scope, t)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300 xl:px-6 xl:py-4">
                    {contributor.expertise || "—"}
                  </td>
                  <td className="px-4 py-3 xl:px-6 xl:py-4">
                    <StatusCard status={contributor.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300 xl:px-6 xl:py-4">
                    {moment(contributor.createdAt).format("DD/MM/YYYY")}
                  </td>
                  <td className="px-4 py-3 text-right xl:px-6 xl:py-4">
                    <ChevronRight className="ml-auto h-4 w-4 text-gray-500" />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <UsersRound className="h-8 w-8" />
                    <p className="text-sm">
                      {t("common.noContributorsFound", "No contributors found")}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllContributorsTable;
