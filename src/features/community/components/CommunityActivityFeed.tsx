"use client";

import React from "react";
import { Eye, Heart, Link2, Newspaper } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CommunityPostPage } from "../model/types";
import {
  displayName,
  formatDate,
  getHostname,
  interpolate,
  isHttpUrl,
} from "../model/format";
import CommunityAvatar from "./CommunityAvatar";
import CommunityActivityPagination from "./CommunityActivityPagination";

const CommunityActivityFeed = ({
  posts,
  activityPage,
}: {
  posts: CommunityPostPage | null;
  activityPage: number;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const items = posts?.items ?? [];

  return (
    <section className="flex min-h-[420px] max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#1E1E1E] p-5 shadow xl:min-h-0 xl:max-h-none xl:flex-1 xl:basis-0">
      <header className="shrink-0 border-b border-white/5 pb-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
          <Newspaper className="h-4 w-4 text-gray-400" />
          {t("community.activity.title", "Post activity")}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">
          {t("community.activity.description", "Recent posts from the community.")}
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col pt-4">
        {!posts ? (
          <p className="flex flex-1 items-center justify-center py-6 text-center text-sm text-gray-500">
            {t(
              "community.activity.unavailable",
              "Recent post activity is unavailable.",
            )}
          </p>
        ) : items.length === 0 ? (
          <p className="flex flex-1 items-center justify-center py-6 text-center text-sm text-gray-500">
            {t("community.activity.empty", "No recent posts yet.")}
          </p>
        ) : (
          <>
            <ul className="-mx-2 min-h-0 flex-1 space-y-1 overflow-y-auto px-2 custom-scrollbar">
              {items.map((post) => {
                const rawTitle = post.title?.trim() ?? "";
                const titleIsUrl = isHttpUrl(rawTitle);
                const title = titleIsUrl
                  ? t("community.activity.linkPost", "Link post")
                  : rawTitle || t("community.activity.untitled", "Untitled post");
                const author =
                  displayName(post.author) ||
                  t("community.drawer.unknownUser", "Unknown user");
                const published = formatDate(post.publishedAt ?? post.createdAt);
                const views = post.viewCount ?? post.viewsCount ?? 0;
                const likes = post.likeCount ?? post.likesCount ?? 0;

                return (
                  <li
                    key={post.id}
                    className="rounded-xl p-2 transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <CommunityAvatar
                        name={author}
                        src={post.author?.profilePictureUrl}
                        className="mt-0.5 h-9 w-9"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white" title={rawTitle || undefined}>
                          {title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-gray-500">
                          {interpolate(
                            t("community.activity.by", "by {name}"),
                            { name: author },
                          )}
                          {post.category?.name ? ` · ${post.category.name}` : ""}
                        </p>
                        {titleIsUrl && rawTitle && (
                          <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-cyan-300/80">
                            <Link2 className="h-3 w-3 shrink-0" />
                            <span className="truncate">{getHostname(rawTitle)}</span>
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
                          <span>
                            {t("community.activity.published", "Published")} {published}
                          </span>
                          <span
                            className="inline-flex items-center gap-1"
                            aria-label={interpolate(
                              t("community.activity.views", "{count} views"),
                              { count: views.toLocaleString() },
                            )}
                          >
                            <Eye className="h-3 w-3" />
                            {views.toLocaleString()}
                          </span>
                          <span
                            className="inline-flex items-center gap-1"
                            aria-label={interpolate(
                              t("community.activity.likes", "{count} likes"),
                              { count: likes.toLocaleString() },
                            )}
                          >
                            <Heart className="h-3 w-3" />
                            {likes.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {posts.totalPages > 1 && (
              <div className="mt-3 shrink-0">
                <CommunityActivityPagination
                  currentPage={posts.page || activityPage}
                  totalPages={posts.totalPages}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default CommunityActivityFeed;
