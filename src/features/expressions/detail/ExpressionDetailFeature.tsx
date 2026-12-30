"use client";

import React, { useState } from "react";
import { GoBackButton } from "@/features/shared";
import { useScrollRestoration } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { EXPRESSIONS_LIST_PATH } from "../model/constants";
import type { ExpressionDetail } from "../model/types";
import {
  ExpressionKindBadge,
  ExpressionStatusBadge,
} from "../components/ExpressionBadges";
import ExpressionActions from "../moderation/ExpressionActions";
import ExpressionOverview from "./ExpressionOverview";
import RelatedExpressionsSection from "./ExpressionRelatedSection";

const ExpressionDetailFeature = ({
  initial,
  submittedByName,
  approvedByName,
  rejectedByName,
}: {
  initial: ExpressionDetail;
  submittedByName?: string | null;
  approvedByName?: string | null;
  rejectedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [data, setData] = useState<ExpressionDetail>(initial);
  const scrollRef = useScrollRestoration<HTMLDivElement>("expression-detail");

  return (
    <div
      ref={scrollRef}
      className="h-full min-h-0 overflow-y-auto p-3 text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8"
    >
      <GoBackButton fallbackHref={EXPRESSIONS_LIST_PATH} />

      <div className="dark-box w-full space-y-6 px-4 pb-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <ExpressionKindBadge kind={String(data.kind)} />
              <ExpressionStatusBadge status={String(data.status)} />
            </div>
            <h1 className="break-words text-2xl font-semibold">{data.text}</h1>
            {data.meaning && (
              <p className="whitespace-pre-wrap text-sm text-gray-300">
                {data.meaning}
              </p>
            )}
          </div>

          <ExpressionActions data={data} onUpdated={setData} />
        </div>

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex w-full flex-col gap-2 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
            <p className="text-sm text-red-400">
              {t("expressions.fields.rejectionReason", "Reason for rejection")}
            </p>
            <p className="whitespace-pre-wrap font-normal">{data.rejectionReason}</p>
          </div>
        )}

        {data.status === "archived" && (
          <div className="flex w-full flex-col gap-2 rounded-md border border-[#ffe6b0] bg-[#ffe6b0]/10 px-4 py-4 text-sm text-[#ffe6b0] md:px-8">
            {t("expressions.actions.archiveBody", "This expression is archived.")}
          </div>
        )}

        <ExpressionOverview
          data={data}
          submittedByName={submittedByName}
          approvedByName={approvedByName}
          rejectedByName={rejectedByName}
        />

        <RelatedExpressionsSection data={data} onUpdated={setData} />
      </div>
    </div>
  );
};

export default ExpressionDetailFeature;
