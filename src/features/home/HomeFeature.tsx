import { LocaleWrapper, PermissionGate } from "../shared";
import { fetchUserStats } from "../users/api/fetchUserStats";
import { getHomeStats } from "./api/getHomeStats";
import {
  AccountsOverview,
  ActivityLog,
  Community,
  ContentHealth,
  Contributors,
  DailyActiveUsers,
  HomeAnalytics,
  ModerationQueue,
  OperationalBreakdowns,
  OverrideWordOfTheDay,
  OverviewHeader,
  RecentUsers,
  ScheduledWordOfTheDay,
  SearchInsights,
  SetWordOfTheDay,
  TopContributors,
  TopUsers,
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
    <div className="w-full max-w-screen bg-[#18191f] p-4 text-white md:p-6 lg:p-8">
      <div className="mx-auto flex w-full min-w-0 flex-col gap-5 md:gap-6 lg:gap-8">
        <OverviewHeader />

        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <LocaleWrapper
              item="home.loadError"
              fallback="We couldn't load the dashboard data. Please refresh the page."
            />
          </div>
        ) : null}

        <HomeAnalytics
          stats={stats?.stats}
          contentHealth={stats?.contentHealth}
          classApplication={stats?.classApplication}
          supportTicket={stats?.supportTicket}
        />

        <PermissionGate permission="view_word">
          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <WordOfTheDay data={stats?.wordOfTheDay} />
            <ScheduledWordOfTheDay data={stats?.scheduledWords} />
            <TrendingWords data={stats?.trendingWords} />
          </div>
        </PermissionGate>

        <ModerationQueue />

        <ContentHealth data={stats?.contentHealth} />

        <PermissionGate permission="view_word">
          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <WordGrowth
              weekly={stats?.wordGrowthWeeklyStats}
              monthly={stats?.wordGrowthMonthlyStats}
              className="lg:col-span-2"
            />
            <SearchInsights data={stats?.trendingWords} />
          </div>
        </PermissionGate>

        {stats ? (
          <OperationalBreakdowns
            classApplication={stats.classApplication}
            supportTicket={stats.supportTicket}
            registration={stats.registrationByPlatform}
          />
        ) : null}

        <PermissionGate permission="view_user">
          <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
            <DailyActiveUsers data={stats?.dailyActiveUsers} />
            <AccountsOverview stats={userStats} />
            <TopContributors data={stats?.topContributors} />
          </div>
        </PermissionGate>

        <PermissionGate permission="view_user">
          <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-4 lg:gap-6">
            <TopUsers data={stats?.topUsers} className="min-w-0 lg:col-span-3" />
            <Contributors
              stats={stats?.stats}
              className="min-w-0 lg:col-span-1"
            />
          </div>
        </PermissionGate>

        <PermissionGate permission="view_user">
          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3 xl:gap-6">
            <RecentUsers data={stats?.recentUsers} className="xl:col-span-2" />
            <Community stats={stats?.stats} />
          </div>
        </PermissionGate>

        <ActivityLog />
      </div>
    </div>
  );
};

export default HomeFeature;
