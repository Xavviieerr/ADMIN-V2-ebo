import type { HomeStatsSummary } from "../types";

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
): StatCard[] {
  const approved = stats?.approvedContributors ?? 0;
  const pending = stats?.pendingContributors ?? 0;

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
      key: "contributors",
      label: t("home.contributorsStat", "Contributors"),
      value: formatNumber(stats?.totalContributors),
      caption: `${approved} ${t("common.approved", "Approved")} · ${pending} ${t("common.pending", "Pending")}`,
      href: "/users",
      permission: "view_user",
    },
    {
      key: "flaggedPosts",
      label: t("home.flaggedPostsStat", "Flagged posts"),
      value: formatNumber(stats?.flaggedPosts),
      caption: t("home.flaggedPostsDesc", "Community posts flagged for review"),
    },
  ];
}
