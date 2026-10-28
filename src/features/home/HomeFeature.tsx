import { LocaleWrapper, PermissionGate } from "../shared";
import { fetchUserStats } from "../users/api/fetchUserStats";
import { getHomeStats } from "./api/getHomeStats";
import {
  AccountsOverview,
  Community,
  ContentHealth,
  Contributors,
  DailyActiveUsers,
  HomeAnalytics,
  ModerationQueue,
  MostActiveContributors,
  OverrideWordOfTheDay,
  OverviewHeader,
  RecentUsers,
  ScheduledWordOfTheDay,
  SearchInsights,
  SetWordOfTheDay,
  TopContributors,
  TrendingWords,
  WordGrowth,
  WordOfTheDay,
} from "./components";
import type { HomeStats } from "./types";

const HomeFeature = async ({ query }: { query: { page: string } }) => {
  const { page = "home" } = query;

  if (page == "newWord") return <SetWordOfTheDay />;
  if (page == "overrideWord") return <OverrideWordOfTheDay />;

  const [{ data, error }, userStats] = await Promise.all([
    getHomeStats(),
    fetchUserStats(),
  ]);

  const stats: HomeStats | undefined = data;

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="mx-auto flex w-full flex-col gap-5 pb-20 md:gap-6 lg:gap-8">
        <OverviewHeader />

        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <LocaleWrapper
              item="home.loadError"
              fallback="We couldn't load the dashboard data. Please refresh the page."
            />
          </div>
        ) : null}

        <HomeAnalytics stats={stats?.stats} />

        <PermissionGate permission="view_word">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <WordOfTheDay data={stats?.wordOfTheDay} />
            <ScheduledWordOfTheDay data={stats?.scheduledWords} />
            <TrendingWords data={stats?.trendingWords} />
          </div>
        </PermissionGate>

        <ContentHealth data={stats?.contentHealth} />

        <PermissionGate permission="view_word">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <WordGrowth
              weekly={stats?.wordGrowthWeeklyStats}
              monthly={stats?.wordGrowthMonthlyStats}
              className="lg:col-span-2"
            />
            <SearchInsights data={stats?.trendingWords} />
          </div>
        </PermissionGate>

        <PermissionGate permission="view_word">
          <ModerationQueue words={stats?.recentWords} />
        </PermissionGate>

        <PermissionGate permission="view_user">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
            <DailyActiveUsers data={stats?.dailyActiveUsers} />
            <AccountsOverview
              stats={userStats}
              registration={stats?.registrationByPlatform}
            />
            <TopContributors data={stats?.topContributors} />
          </div>
        </PermissionGate>

        <PermissionGate permission="view_user">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            <MostActiveContributors data={stats?.topUsers} />
            <Contributors stats={stats?.stats} />
          </div>
        </PermissionGate>

        <PermissionGate permission="view_user">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <RecentUsers data={stats?.recentUsers} className="lg:col-span-2" />
            <Community stats={stats?.stats} />
          </div>
        </PermissionGate>
      </div>
    </div>
  );
};

export default HomeFeature;
