import type {
  ClassApplicationStats,
  HomeStatsSummary,
  SupportTicketStats,
} from "../types";
import {
  getOpenClassApplications,
  getOpenSupportTickets,
} from "../utils/dashboard";

type TFunction = (key: string, defaultValue?: string) => string;

export type StatCard = {
  key: string;
  label: string;
  value: string;
  caption: string;
  href?: string;
  permission?: string;
};

function formatNumber(value: number | undefined): string {
  return (Number(value) || 0).toLocaleString();
}

export function getStatCards(
  stats: HomeStatsSummary | undefined,
  t: TFunction,
  pendingReview = 0,
  classApplication?: ClassApplicationStats | null,
  supportTicket?: SupportTicketStats | null,
): StatCard[] {
  return [
    {
      key: "totalUsers",
      label: t("home.totalUsersStat", "Total users"),
      value: formatNumber(stats?.totalUsers),
      caption: t("home.totalUsersDesc", "Total number of users"),
      href: "/users",
      permission: "view_user",
    },
    {
      key: "activeToday",
      label: t("home.activeTodayStat", "Active today"),
      value: formatNumber(stats?.activeUsersToday),
      caption: t("home.activeTodayDesc", "Active in the last 24 hours"),
      href: "/users",
      permission: "view_user",
    },
    {
      key: "activeWeek",
      label: t("home.activeWeekStat", "Active this week"),
      value: formatNumber(stats?.activeUsersThisWeek),
      caption: t("home.activeWeekDesc", "Active in the last 7 days"),
      href: "/users",
      permission: "view_user",
    },
    {
      key: "activeMonth",
      label: t("home.activeMonthStat", "Active this month"),
      value: formatNumber(stats?.activeUsersThisMonth),
      caption: t("home.activeMonthDesc", "Active in the last 30 days"),
      href: "/users",
      permission: "view_user",
    },
    {
      key: "awaitingReview",
      label: t("home.awaitingReview", "Awaiting review"),
      value: formatNumber(pendingReview),
      caption: t("home.awaitingReviewDesc", "Entries waiting for moderation"),
      href: "#moderation-queue",
    },
    {
      key: "flaggedPosts",
      label: t("home.flaggedPostsStat", "Flagged posts"),
      value: formatNumber(stats?.flaggedPosts),
      caption: t("home.flaggedPostsDesc", "Community posts flagged for review"),
    },
    {
      key: "openClassApplications",
      label: t("home.openClassApplicationsStat", "Open class applications"),
      value: formatNumber(getOpenClassApplications(classApplication)),
      caption: t(
        "home.openClassApplicationsDesc",
        "Applications still in progress",
      ),
      href: "/classes",
      permission: "view_class",
    },
    {
      key: "openSupportTickets",
      label: t("home.openSupportTicketsStat", "Open support tickets"),
      value: formatNumber(getOpenSupportTickets(supportTicket)),
      caption: t(
        "home.openSupportTicketsDesc",
        "Tickets waiting to be resolved",
      ),
      href: "/support",
    },
  ];
}
