"use client";

import Link from "next/link";
import { UsersRound } from "lucide-react";
import { LocaleWrapper } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { ROLE_FILTER_OPTIONS, ADMIN_ROLE_FILTER_OPTIONS } from "../../constants";

const UserFilter = ({
  role,
  isSuperAdmin,
  isAdmin,
  handleRoleFilterChange,
}: {
  role: string;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  handleRoleFilterChange: (role: string) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!isAdmin) return null;

  const options = isSuperAdmin ? ROLE_FILTER_OPTIONS : ADMIN_ROLE_FILTER_OPTIONS;
  const isContributorsView = role === "contributor";

  return (
    <div className="mt-10 flex w-full items-center gap-3 max-md:overflow-x-auto max-md:pb-1">
      {options.map((item) => {
        const isActive = role === item.value;
        return (
          <button
            key={item.value}
            onClick={() => handleRoleFilterChange(item.value)}
            className={`${
              isActive
                ? "primary-btn font-medium"
                : "border-dashed border-gray-txt-100 hover:border-gray-txt-50 hover:font-medium transition-all duration-300 ease-in-out"
            } shrink-0 rounded border px-5 py-2`}
          >
            <LocaleWrapper item={item.label} />
          </button>
        );
      })}

      {isContributorsView ? (
        <Link
          href="/users/contributors"
          className="primary-btn ml-auto inline-flex shrink-0 items-center gap-2 rounded px-4 py-2 text-sm font-medium"
        >
          <UsersRound className="h-4 w-4" />
          {t("common.viewAllContributors", "View all contributors")}
        </Link>
      ) : null}
    </div>
  );
};

export default UserFilter;
