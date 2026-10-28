"use client";

import Link from "next/link";
import moment from "moment";
import { CalendarDays, Plus } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { ScheduledWord } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

const ScheduledWordOfTheDay = ({
  data,
}: {
  data: ScheduledWord[] | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const words = data ?? [];

  return (
    <DashboardCard
      title={t("home.scheduledWords", "Scheduled words")}
      action={
        <PermissionGate permission="add_word">
          <Link href="/home?page=newWord" className={compactActionClass}>
            <Plus size={14} />
            {t("home.addNew", "Add New")}
          </Link>
        </PermissionGate>
      }
    >
      {words.length > 0 ? (
        <ul className="custom-scrollbar max-h-[320px] space-y-3 overflow-y-auto pr-1">
          {words.map((word) => (
            <li
              key={word.id}
              className="flex items-start justify-between gap-3 border-b border-gray-txt-50/15 pb-3 last:border-0 last:pb-0"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={14}
                    className="shrink-0 text-gray-txt-50/70"
                  />
                  <span className="text-xs text-gray-txt-50">
                    {word.scheduledDate
                      ? moment(word.scheduledDate).format("MMM D, YYYY")
                      : "—"}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-white">
                  {word.word?.ota?.trim() || "—"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  word.isPublished
                    ? "bg-green-500/10 text-green-400"
                    : "bg-amber-500/10 text-amber-400"
                }`}
              >
                {word.isPublished
                  ? t("home.published", "Published")
                  : t("home.notPublished", "Not published")}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <CardEmptyState
          message={t("home.noScheduledWords", "No words are scheduled yet.")}
          icon={<CalendarDays size={28} />}
          action={
            <PermissionGate permission="add_word">
              <Link href="/home?page=newWord" className={compactActionClass}>
                <Plus size={14} />
                {t("home.scheduleNext", "Schedule next")}
              </Link>
            </PermissionGate>
          }
        />
      )}
    </DashboardCard>
  );
};

export default ScheduledWordOfTheDay;
