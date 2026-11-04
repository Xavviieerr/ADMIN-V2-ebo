"use client";

import React, { useState } from "react";
import { Flag, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CommunityFlag } from "../model/types";
import CommunityTable from "./CommunityTable";
import CommunityMobileCards from "./CommunityMobileCards";
import CommunityPagination from "./CommunityPagination";
import CommunityReviewDrawer from "./CommunityReviewDrawer";

const CommunityContent = ({
  items,
  total,
  currentPage,
  totalPages,
  limit,
}: {
  items: CommunityFlag[];
  total: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [selectedFlag, setSelectedFlag] = useState<CommunityFlag | null>(null);

  const handleSuccess = () => {
    setSelectedFlag(null);
    router.refresh();
  };

  return (
    <>
      <section className="flex min-h-[480px] max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#1E1E1E] shadow xl:min-h-0 xl:max-h-none xl:flex-1">
        <header className="flex shrink-0 flex-col gap-3 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white">
              {t("community.queue.title", "Flagged content")}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {t(
                "community.queue.description",
                "Reported content waiting for a moderation decision.",
              )}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-gray-300">
            <Flag className="h-3.5 w-3.5 text-amber-300" />
            {total.toLocaleString()}
          </span>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-auto custom-scrollbar">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h3 className="text-base font-semibold text-white">
                {t("community.empty.title", "No flagged content")}
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-gray-500">
                {t(
                  "community.empty.description",
                  "There are no reports matching these filters.",
                )}
              </p>
            </div>
          ) : (
            <>
              <CommunityTable items={items} onReview={setSelectedFlag} />
              <CommunityMobileCards items={items} onReview={setSelectedFlag} />
            </>
          )}
        </div>

        {totalPages >= 1 && (
          <div className="shrink-0 border-t border-white/5 px-5 py-4">
            <CommunityPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={total}
              limit={limit}
            />
          </div>
        )}
      </section>

      <CommunityReviewDrawer
        flag={selectedFlag}
        onClose={() => setSelectedFlag(null)}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default CommunityContent;
