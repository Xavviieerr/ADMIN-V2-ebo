"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type {
  ClassApplicationStats,
  PlatformRegistration,
  SupportTicketStats,
} from "../types";
import ClassApplicationsCard from "./breakdowns/class-applications-card";
import PlatformRegistrationsCard from "./breakdowns/platform-registrations-card";
import SupportTicketsCard from "./breakdowns/support-tickets-card";

type OperationalBreakdownsProps = {
  classApplication?: ClassApplicationStats;
  supportTicket?: SupportTicketStats;
  registration?: PlatformRegistration[];
};

/**
 * Composes the operational breakdown row. Data shaping lives in each card's
 * view-model helper, so this component only arranges the three cards.
 */
export default function OperationalBreakdowns({
  classApplication,
  supportTicket,
  registration,
}: OperationalBreakdownsProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section
      aria-label={t("home.operationalBreakdowns", "Operational breakdowns")}
      className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12 xl:gap-6"
    >
      <div className="min-w-0 md:col-span-1 xl:col-span-5">
        <ClassApplicationsCard data={classApplication} />
      </div>
      <div className="min-w-0 md:col-span-1 xl:col-span-4">
        <SupportTicketsCard data={supportTicket} />
      </div>
      <div className="min-w-0 md:col-span-2 xl:col-span-3">
        <PlatformRegistrationsCard data={registration} />
      </div>
    </section>
  );
}
