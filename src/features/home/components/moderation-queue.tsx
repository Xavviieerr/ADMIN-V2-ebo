"use client";

import Link from "next/link";
import moment from "moment";
import { ShieldCheck } from "lucide-react";
import { PermissionGate, StatusCard } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { HomeWord } from "../types";
import { getPendingWords } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
  compactActionClass,
} from "./dashboard-card";

function translationCounts(word: HomeWord) {
  return {
    en: word.efaEng?.length ?? 0,
    ko: word.efaKor?.length ?? 0,
  };
}

function shortDate(value?: string): string {
  return value ? moment(value).format("MMM D") : "—";
}

const ModerationQueue = ({ words }: { words: HomeWord[] | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const pending = getPendingWords(words);
  const visiblePending = pending.slice(0, 6);

  return (
    <DashboardCard
      title={t("home.moderationQueue", "Moderation queue")}
      action={
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
            {pending.length} {t("common.pending", "Pending")}
          </span>
          <PermissionGate permission="view_word">
            <Link href="/guonopedia/dictionary" className={cardLinkClass}>
              {t("home.viewAll", "View All")}
            </Link>
          </PermissionGate>
        </div>
      }
    >
      {pending.length > 0 ? (
        <>
          <div className="custom-scrollbar hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-txt-50/15 text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.word", "Word")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("home.dialect", "Dialect")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("home.submitted", "Submitted")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("home.translations", "Translations")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.status", "Status")}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t("common.review", "Review")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visiblePending.map((word) => {
                  const counts = translationCounts(word);
                  return (
                    <tr
                      key={word.id}
                      className="border-b border-gray-txt-50/10 last:border-0"
                    >
                      <td className="py-3 pr-4">
                        <Link
                          href={`/guonopedia/dictionary/${word.id}`}
                          className="font-medium capitalize text-white transition-colors hover:text-foreground"
                        >
                          {word.ota?.trim() || "—"}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-xs text-gray-txt-50">
                        {word.erevwe?.trim() || "—"}
                      </td>
                      <td className="py-3 pr-4 text-xs text-gray-txt-50">
                        {shortDate(word.createdAt)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-gray-txt-50">
                        EN {counts.en} · KO {counts.ko}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusCard status={word.status} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/guonopedia/dictionary/${word.id}`}
                          className={compactActionClass}
                        >
                          {t("common.review", "Review")}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {visiblePending.map((word) => {
              const counts = translationCounts(word);
              return (
                <div
                  key={word.id}
                  className="rounded-xl border border-gray-txt-50/15 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/guonopedia/dictionary/${word.id}`}
                        className="truncate text-sm font-medium capitalize text-white"
                      >
                        {word.ota?.trim() || "—"}
                      </Link>
                      <p className="mt-1 text-xs text-gray-txt-50">
                        {word.erevwe?.trim() || "—"} ·{" "}
                        {shortDate(word.createdAt)}
                      </p>
                    </div>
                    <StatusCard status={word.status} />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-txt-50">
                      EN {counts.en} · KO {counts.ko}
                    </span>
                    <Link
                      href={`/guonopedia/dictionary/${word.id}`}
                      className={compactActionClass}
                    >
                      {t("common.review", "Review")}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-gray-txt-50/70">
            {t(
              "home.showingRecentSubmissions",
              "Showing recent dictionary submissions.",
            )}
          </p>
        </>
      ) : (
        <CardEmptyState
          message={t("home.noPendingWords", "No words are waiting for review.")}
          icon={<ShieldCheck size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default ModerationQueue;
