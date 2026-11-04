import React from "react";
import { redirect } from "next/navigation";
import { LocaleWrapper } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import {
  fetchCommunityFlagStats,
  fetchFlaggedContent,
  fetchRecentCommunityPosts,
} from "../api/community";
import { getCommunityErrorMessage } from "../api/errors";
import {
  COMMUNITY_ACTIVITY_LIMIT,
  COMMUNITY_LIST_LIMIT,
} from "../model/constants";
import { communityListHref, parseCommunityListQuery } from "../model/list-query";
import type {
  CommunityFlagPage,
  CommunityFlagStats,
  CommunityPostPage,
  CommunitySearchParams,
} from "../model/types";
import CommunityStats from "../components/CommunityStats";
import CommunityToolbar from "../components/CommunityToolbar";
import CommunityContent from "../components/CommunityContent";
import CommunityActivityFeed from "../components/CommunityActivityFeed";
import CommunityErrorState from "../components/CommunityErrorState";

const CommunityListFeature = async ({
  searchParams,
}: {
  searchParams: CommunitySearchParams;
}) => {
  const query = parseCommunityListQuery(searchParams);
  const token = await getServerAccessToken();

  let stats: CommunityFlagStats | null = null;
  try {
    stats = await fetchCommunityFlagStats(token);
  } catch {
    stats = null;
  }

  let data: CommunityFlagPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchFlaggedContent(
      {
        page: query.page,
        limit: COMMUNITY_LIST_LIMIT,
        status: query.status,
        reason: query.reason || undefined,
        search: query.search || undefined,
        contentType: query.contentType,
      },
      token,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    listError = error;
  }

  const lastListPage = Math.max(Number(data?.totalPages) || 1, 1);
  if (data && query.page > lastListPage) {
    redirect(
      communityListHref({
        search: query.search,
        status: query.status,
        reason: query.reason,
        contentType: query.contentType,
        page: lastListPage,
        activityPage: query.activityPage,
      }),
    );
  }

  let activity: CommunityPostPage | null = null;
  try {
    activity = await fetchRecentCommunityPosts(token, {
      page: query.activityPage,
      limit: COMMUNITY_ACTIVITY_LIMIT,
    });
    if (activity.totalPages >= 1 && query.activityPage > activity.totalPages) {
      activity = await fetchRecentCommunityPosts(token, {
        page: activity.totalPages,
        limit: COMMUNITY_ACTIVITY_LIMIT,
      });
    }
  } catch {
    activity = null;
  }

  const activityPage = activity?.page || query.activityPage;

  return (
    <div className="flex min-h-full flex-col bg-[#18191f] p-3 pb-24 font-plus-sans text-white sm:p-4 md:p-6 lg:p-8 xl:h-full xl:min-h-0 xl:overflow-hidden xl:pb-8">
      <div className="grid min-h-0 grid-cols-1 items-stretch gap-6 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-h-0 min-w-0 flex-col gap-4">
          <header className="shrink-0">
            <h1 className="text-2xl font-semibold">
              <LocaleWrapper item="community.title" fallback="Community" />
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              <LocaleWrapper
                item="community.subtitle"
                fallback="Review reported content and keep the community healthy."
              />
            </p>
          </header>

          <CommunityToolbar />

          <div className="flex min-h-0 flex-1 flex-col">
            {data ? (
              <CommunityContent
                items={data.items ?? []}
                total={data.total ?? 0}
                currentPage={Number(data.page) || query.page}
                totalPages={Number(data.totalPages) || 0}
                limit={Number(data.limit) || COMMUNITY_LIST_LIMIT}
              />
            ) : (
              <CommunityErrorState
                message={getCommunityErrorMessage(
                  listError,
                  "An unexpected error occurred",
                )}
              />
            )}
          </div>
        </div>

        <aside className="flex min-h-0 min-w-0 flex-col gap-4">
          <CommunityStats stats={stats} />
          <CommunityActivityFeed posts={activity} activityPage={activityPage} />
        </aside>
      </div>
    </div>
  );
};

export default CommunityListFeature;
