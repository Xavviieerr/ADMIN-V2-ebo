"use client";

import Link from "next/link";
import { LifeBuoy, LogOut, Settings, ShieldCheck, UserRound } from "lucide-react";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { usePermissions } from "@/hooks/usePermissions";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";

export default function SettingsPage() {
  const { currentUser, isSuperAdmin } = usePermissions();
  const { logout } = useLogout();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const displayName = currentUser?.firstName
    ? `${currentUser.firstName} ${currentUser.lastName ?? ""}`.trim()
    : currentUser?.username ?? "Admin";

  return (
    <div className="min-h-screen w-full bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 md:gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {t("settings.title", "Settings")}
          </h1>
          <p className="text-sm text-gray-500">
            {t(
              "settings.description",
              "Manage your admin account and session preferences.",
            )}
          </p>
        </header>

        <section className="dark-box flex flex-col gap-5 p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/10">
              <UserRound className="h-7 w-7 text-foreground" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">
                {t("settings.account", "Account")}
              </h2>
              <p className="mt-1 truncate text-sm text-gray-400">
                {displayName}
                {currentUser?.username ? ` · @${currentUser.username}` : ""}
              </p>
              {currentUser?.email ? (
                <p className="truncate text-sm text-gray-500">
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
                : String(currentUser?.role ?? "admin").replace(/_/g, " ")}
            </span>
          </div>
        </section>

        <section className="dark-box flex flex-col gap-4 p-6 md:p-8">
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
            <span className="text-gray-500">→</span>
          </Link>
        </section>

        <section className="dark-box flex flex-col gap-4 p-6 md:p-8">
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
      </div>
    </div>
  );
}
