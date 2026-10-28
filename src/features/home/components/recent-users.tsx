"use client";

import Link from "next/link";
import Image from "next/image";
import moment from "moment";
import { Users } from "lucide-react";
import { PermissionGate, StatusCard } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { HomeUser } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

function displayName(user: HomeUser): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
}

function joinedDate(value?: string): string {
  return value ? moment(value).format("MMM D, YYYY") : "—";
}

function roleLabel(
  role: string,
  t: (key: string, defaultValue?: string) => string,
): string {
  const normalized = (role ?? "").toLowerCase();

  if (normalized === "super_admin" || normalized === "superadmin") {
    return t("common.superAdmin", "Super Admin");
  }
  if (normalized === "admin") return t("common.admin", "Admin");
  if (normalized === "contributor") {
    return t("common.contributor", "Contributor");
  }
  if (normalized === "user") return t("common.user", "User");

  return role;
}

const RecentUsers = ({
  data,
  className,
}: {
  data: HomeUser[] | undefined;
  className?: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const users = data ?? [];

  return (
    <DashboardCard
      title={t("home.recentUsers", "Recent users")}
      className={className}
      action={
        <PermissionGate permission="view_user">
          <Link href="/users" className={cardLinkClass}>
            {t("home.viewAll", "View All")}
          </Link>
        </PermissionGate>
      }
    >
      {users.length > 0 ? (
        <>
          <div className="custom-scrollbar hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-txt-50/15 text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.user", "User")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.role", "Role")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.status", "Status")}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t("home.joined", "Joined")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 6).map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-txt-50/10 last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        href={`/users/${user.id}`}
                        className="flex min-w-0 items-center gap-3"
                      >
                        <Image
                          src={user.profilePictureUrl || "/default-avatar.svg"}
                          alt={displayName(user) || user.username}
                          width={32}
                          height={32}
                          className="h-8 w-8 shrink-0 rounded-full object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-medium capitalize text-white">
                            {displayName(user) || user.username}
                          </span>
                          <span className="block truncate text-xs text-gray-txt-50/70">
                            {user.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs capitalize text-gray-txt-50">
                      {roleLabel(user.role, t)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusCard status={user.status} />
                    </td>
                    <td className="py-3 text-right text-xs text-gray-txt-50">
                      {joinedDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="custom-scrollbar grid gap-3 md:hidden">
            {users.slice(0, 6).map((user) => (
              <li
                key={user.id}
                className="rounded-xl border border-gray-txt-50/15 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/users/${user.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <Image
                      src={user.profilePictureUrl || "/default-avatar.svg"}
                      alt={displayName(user) || user.username}
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium capitalize text-white">
                        {displayName(user) || user.username}
                      </span>
                      <span className="block truncate text-xs text-gray-txt-50/70">
                        {user.email}
                      </span>
                    </span>
                  </Link>
                  <StatusCard status={user.status} />
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-txt-50">
                  <span className="capitalize">
                    {roleLabel(user.role, t)}
                  </span>
                  <span>{joinedDate(user.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <CardEmptyState
          message={t("home.nothingHere", "Nothing to see here.")}
          icon={<Users size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default RecentUsers;
