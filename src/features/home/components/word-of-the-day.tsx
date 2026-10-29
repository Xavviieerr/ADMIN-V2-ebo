"use client";

import Link from "next/link";
import moment from "moment";
import { BookOpen, CalendarDays } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { WordOfTheDay as WordOfTheDayType } from "../types";
import { CardEmptyState } from "./dashboard-card";

const WordOfTheDay = ({ data }: { data: WordOfTheDayType | null | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] bg-secondary-bg p-5 shadow md:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-foreground/10 blur-3xl" />

      <div className="relative flex items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-[0.16em] text-gray-txt-50/80">
          {t("home.wordOfTheDay", "Word of the day")}
        </span>
        <BookOpen size={18} className="text-foreground/70" />
      </div>

      {data ? (
        <div className="relative mt-5 flex flex-1 flex-col">
          <p className="break-words text-4xl font-bold leading-tight text-foreground md:text-5xl">
            {data.ota?.trim() || "—"}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-txt-50">
            <span>
              {t("home.source", "Source")}:{" "}
              <span className="text-white/80">
                {data.metadata?.source || "—"}
              </span>
            </span>
            <span>
              {t("home.generatedOn", "Generated")}{" "}
              {data.metadata?.generatedAt
                ? moment(data.metadata.generatedAt).format("MMM D, YYYY")
                : "—"}
            </span>
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            <PermissionGate permission="add_word">
              <Link
                href="/home?page=newWord"
                className="primary-btn inline-flex items-center gap-1.5 text-xs font-medium"
              >
                <CalendarDays size={14} />
                {t("home.scheduleNext", "Schedule next")}
              </Link>
            </PermissionGate>
            {/* Temporarily disabled while the override flow is being finalized.
            <PermissionGate permission="add_word">
              <Link
                href="/home?page=overrideWord"
                className={compactActionClass}
              >
                <Pencil size={14} />
                {t("common.edit", "Edit")}
              </Link>
            </PermissionGate>
            */}
          </div>
        </div>
      ) : (
        <CardEmptyState
          message={t(
            "home.noWordOfTheDay",
            "No word of the day has been set yet.",
          )}
          icon={<BookOpen size={28} />}
          action={
            <PermissionGate permission="add_word">
              <Link
                href="/home?page=newWord"
                className="primary-btn inline-flex items-center gap-1.5 text-xs font-medium"
              >
                <CalendarDays size={14} />
                {t("home.scheduleNext", "Schedule next")}
              </Link>
            </PermissionGate>
          }
        />
      )}
    </section>
  );
};

export default WordOfTheDay;
