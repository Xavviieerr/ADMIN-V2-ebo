"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  HandCoins,
  LifeBuoy,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { usePermissions } from "@/hooks/usePermissions";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { DonationsPanel } from "@/features/donations";
import { NoAccessState } from "@/features/shared";
import { DONATION_PERMISSIONS } from "@/types/permissions";
import {
  settingsCategoryHref,
  type SettingsCategory,
} from "./model/categories";

const CATEGORY_CONFIG: {
  id: SettingsCategory;
  labelKey: string;
  fallback: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "account",
    labelKey: "settings.account",
    fallback: "Account",
    icon: UserRound,
  },
  {
    id: "donations",
    labelKey: "settings.donations",
    fallback: "Donations",
    icon: HandCoins,
  },
  {
    id: "province",
    labelKey: "settings.province",
    fallback: "Province",
    icon: MapPin,
  },
  {
    id: "resources",
    labelKey: "settings.resources",
    fallback: "Resources",
    icon: BookOpen,
  },
  {
    id: "session",
    labelKey: "settings.session",
    fallback: "Session",
    icon: Settings,
  },
];

const SettingsFeature = ({
  category,
}: {
  category: SettingsCategory;
}) => {
  const {
    currentUser,
    isSuperAdmin,
    hasPermission,
    isLoading: permissionsLoading,
  } = usePermissions();
  const { logout } = useLogout();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const canViewDonations = hasPermission(DONATION_PERMISSIONS.view);
  const showDonationsTab = permissionsLoading || canViewDonations;
  const canViewProvince = hasPermission("view_province");
  const showProvinceTab = permissionsLoading || canViewProvince;
  const visibleCategories = CATEGORY_CONFIG.filter(
    (item) =>
      (item.id !== "donations" || showDonationsTab) &&
      (item.id !== "province" || showProvinceTab),
  );

  const displayName = currentUser?.firstName
    ? `${currentUser.firstName} ${currentUser.lastName ?? ""}`.trim()
    : currentUser?.username ?? "Admin";

  const categoryLinkClass = (active: boolean) =>
    `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
      active
        ? "bg-foreground/15 font-medium text-foreground"
        : "text-gray-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 pb-20 text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 md:gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {t("sidebar.settings", "Settings")}
          </h1>
          <p className="max-w-2xl text-sm text-gray-500">
            {t(
              "settings.description",
              "Manage your admin account, donations, and session preferences.",
            )}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-[230px_minmax(0,1fr)] md:gap-6">
          <nav
            aria-label={t("settings.categoriesLabel", "Settings sections")}
            className="flex min-w-0 flex-col gap-2"
          >
            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar md:flex-col md:overflow-visible md:pb-0">
              {visibleCategories.map((item) => {
                const Icon = item.icon;
                const active = item.id === category;
                return (
                  <Link
                    key={item.id}
                    href={settingsCategoryHref(item.id)}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={categoryLinkClass(active)}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="whitespace-nowrap">
                      {t(item.labelKey, item.fallback)}
                    </span>
                  </Link>
                );
              })}

              {isSuperAdmin && (
                <Link
                  href="/permissions"
                  className={`${categoryLinkClass(false)} md:mt-2 md:border-t md:border-white/10 md:pt-3 md:rounded-none`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    {t("sidebar.permissions", "Permissions")}
                  </span>
                  <ArrowRight className="ml-auto hidden h-3.5 w-3.5 shrink-0 text-gray-500 md:block" />
                </Link>
              )}
            </div>
          </nav>

          <div className="min-w-0">
            {category === "account" && (
              <div className="flex flex-col gap-5">
                <section className="dark-box flex flex-col gap-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10">
                      <UserRound className="h-7 w-7 text-foreground" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold">
                        {t("settings.account", "Account")}
                      </h2>
                      <p className="mt-1 break-words text-sm text-gray-400">
                        {displayName}
                        {currentUser?.username
                          ? ` · @${currentUser.username}`
                          : ""}
                      </p>
                      {currentUser?.email ? (
                        <p className="break-all text-sm text-gray-500">
                          {currentUser.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-sm text-gray-400">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 capitalize">
                      <ShieldCheck className="h-4 w-4 text-foreground" />
                      {isSuperAdmin
                        ? t("common.superAdmin", "Super Admin")
                        : String(currentUser?.role ?? "admin").replace(
                            /_/g,
                            " ",
                          )}
                    </span>
                  </div>
                </section>

                {isSuperAdmin && (
                  <Link
                    href="/permissions"
                    className="dark-box flex items-center justify-between gap-4 transition-colors hover:border-foreground/40"
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-foreground" />
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold">
                          {t("sidebar.permissions", "Permissions")}
                        </span>
                        <span className="mt-1 block text-sm text-gray-500">
                          {t(
                            "settings.permissionsDesc",
                            "View all available permissions and their descriptions.",
                          )}
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-gray-500" />
                  </Link>
                )}
              </div>
            )}

            {category === "donations" && (
              <section className="dark-box flex flex-col gap-5">
                {showDonationsTab ? <DonationsPanel /> : <NoAccessState />}
              </section>
            )}

            {category === "province" && (
              <section className="dark-box flex flex-col gap-4">
                {showProvinceTab ? (
                  <>
                    <div>
                      <h2 className="text-lg font-semibold">
                        {t("settings.province", "Province")}
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        {t(
                          "settings.provinceDesc",
                          "View and manage provinces from the province management page.",
                        )}
                      </p>
                    </div>

                    <Link
                      href="/province"
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition-colors hover:border-foreground/40 hover:bg-white/10"
                    >
                      <span className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-foreground" />
                        {t(
                          "common.provinceManagement",
                          "Province Management",
                        )}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-gray-500" />
                    </Link>
                  </>
                ) : (
                  <NoAccessState />
                )}
              </section>
            )}

            {category === "resources" && (
              <section className="dark-box flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    {t("settings.resources", "Resources")}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {t(
                      "settings.resourcesDesc",
                      "Need a hand? Reach out to the support team.",
                    )}
                  </p>
                </div>

                <Link
                  href="/support"
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition-colors hover:border-foreground/40 hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <LifeBuoy className="h-5 w-5 text-foreground" />
                    {t("sidebar.helpSupport", "Help & Support")}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-500" />
                </Link>
              </section>
            )}

            {category === "session" && (
              <section className="dark-box flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <Settings className="mt-0.5 h-5 w-5 text-foreground" />
                  <div>
                    <h2 className="text-lg font-semibold">
                      {t("settings.session", "Session")}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {t(
                        "settings.sessionDesc",
                        "Sign out of the admin dashboard on this device.",
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/90 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 sm:w-auto sm:self-start sm:px-6"
                >
                  <LogOut className="h-4 w-4" />
                  {t("sidebar.logout", "Logout")}
                </button>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsFeature;
