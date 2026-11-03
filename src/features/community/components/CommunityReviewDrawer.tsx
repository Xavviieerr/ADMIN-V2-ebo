"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  Calendar,
  Check,
  ExternalLink,
  Eye,
  Flag,
  Link2,
  MessageSquare,
  ShieldAlert,
  Trash2,
  User,
  X,
} from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";
import { reviewCommunityFlag } from "../api/community";
import { CommunityApiError, getCommunityErrorMessage } from "../api/errors";
import {
  COMMUNITY_PERMISSIONS,
  type CommunityModerationAction,
} from "../model/constants";
import type { CommunityFlag } from "../model/types";
import {
  displayName,
  formatDateTime,
  getHostname,
  isHttpUrl,
} from "../model/format";
import CommunityAvatar from "./CommunityAvatar";
import {
  FlagPriorityBadge,
  FlagReasonBadge,
  FlagStatusBadge,
} from "./FlagBadges";
import CommunityActionDialog from "./CommunityActionDialog";

const SUCCESS_COPY: Record<
  CommunityModerationAction,
  { key: string; fallback: string }
> = {
  approved: {
    key: "community.actions.successApproved",
    fallback: "Report approved.",
  },
  reviewed: {
    key: "community.actions.successReviewed",
    fallback: "Report marked as reviewed.",
  },
  dismissed: {
    key: "community.actions.successDismissed",
    fallback: "Report dismissed.",
  },
  warn_user: {
    key: "community.actions.successWarned",
    fallback: "User warned.",
  },
  removed: {
    key: "community.actions.successRemoved",
    fallback: "Post removed.",
  },
};

const SectionHeading = ({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
    <span className="text-gray-400">{icon}</span>
    {children}
  </div>
);

const MetaLabel = ({ children }: { children: React.ReactNode }) => (
  <dt className="text-[11px] uppercase tracking-[0.08em] text-gray-500">
    {children}
  </dt>
);

const MetaValue = ({ children }: { children: React.ReactNode }) => (
  <dd className="mt-1 min-w-0 text-sm text-gray-200">{children}</dd>
);

const CommunityReviewDrawer = ({
  flag,
  onClose,
  onSuccess,
}: {
  flag: CommunityFlag | null;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { isSuperAdmin, hasPermission } = usePermissions();
  const [action, setAction] = useState<CommunityModerationAction | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const canModerate =
    isSuperAdmin || hasPermission(COMMUNITY_PERMISSIONS.moderate);

  useEffect(() => {
    if (!flag) return;
    setAction(null);
    closeButtonRef.current?.focus();
  }, [flag]);

  useEffect(() => {
    if (!flag) return;
    const main = document.querySelector<HTMLElement>("main");
    const previousBodyOverflow = document.body.style.overflow;
    const previousMainOverflow = main?.style.overflowY ?? "";
    document.body.style.overflow = "hidden";
    if (main) main.style.overflowY = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      if (main) main.style.overflowY = previousMainOverflow;
    };
  }, [flag]);

  useEffect(() => {
    if (!flag) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !action) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [action, flag, onClose]);

  if (!flag) return null;

  const post = flag.targetPost;
  const rawTitle = post?.title?.trim() ?? "";
  const titleIsUrl = isHttpUrl(rawTitle);
  const postTitle = titleIsUrl
    ? t("community.activity.linkPost", "Link post")
    : rawTitle || t("community.table.untitledPost", "Untitled post");
  const postAuthor =
    displayName(post?.author) || t("community.drawer.unknownUser", "Unknown user");
  const reporter =
    displayName(flag.reporter) || t("community.drawer.unknownUser", "Unknown user");
  const postContent = post?.content?.trim() ?? "";
  const contentIsUrl = isHttpUrl(postContent);

  const handleConfirm = async (input: {
    notes?: string;
    warnMessage?: string;
  }): Promise<boolean> => {
    if (!action) return false;
    try {
      await reviewCommunityFlag(
        flag.id,
        {
          action,
          notes: input.notes,
          warnMessage: input.warnMessage,
        },
        tokenStorage.getAccessToken(),
      );
      toast.success(t(SUCCESS_COPY[action].key, SUCCESS_COPY[action].fallback));
      onSuccess();
      return true;
    } catch (error) {
      const message =
        error instanceof CommunityApiError && error.isForbidden
          ? t(
              "community.actions.permissionDenied",
              "You do not have permission to moderate community posts.",
            )
          : getCommunityErrorMessage(
              error,
              t(
                "community.actions.error",
                "Something went wrong. Please try again.",
              ),
            );
      toast.error(message);
      return false;
    }
  };

  const actionButtonClass =
    "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <div className="fixed inset-0 z-[180]">
        <button
          type="button"
          tabIndex={-1}
          aria-label={t("community.drawer.close", "Close review panel")}
          onClick={onClose}
          className="absolute inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-sm"
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="community-review-title"
          className="absolute inset-y-0 right-0 z-[190] flex w-full max-w-2xl flex-col border-l border-white/10 bg-[#18191f] text-white shadow-2xl shadow-black/50"
        >
          <header className="sticky top-0 z-10 border-b border-white/10 bg-[#18191f]/95 px-4 py-4 backdrop-blur sm:px-6 sm:py-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <Flag className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="community-review-title" className="text-lg font-semibold">
                  {t("community.drawer.title", "Review flagged post")}
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {t(
                    "community.drawer.description",
                    "Review the post and choose the right moderation action.",
                  )}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={t("community.drawer.close", "Close review panel")}
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <FlagReasonBadge reason={flag.reason} />
              <FlagStatusBadge status={flag.status} />
              <FlagPriorityBadge priority={flag.priority} />
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 custom-scrollbar sm:px-6">
            <section className="rounded-2xl border border-white/5 bg-[#1E1E1E] p-5">
              <SectionHeading icon={<MessageSquare className="h-4 w-4" />}>
                {t("community.drawer.postContent", "Post content")}
              </SectionHeading>

              <div className="rounded-xl border border-white/5 bg-black/15 p-4">
                <div className="flex items-start gap-3">
                  <CommunityAvatar
                    name={postAuthor}
                    src={post?.author?.profilePictureUrl}
                    className="h-10 w-10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-white">
                      {postTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">{postAuthor}</p>
                    {titleIsUrl && post?.title && (
                      <a
                        href={post.title}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        {getHostname(post.title)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-white/5 pt-4">
                  {contentIsUrl ? (
                    <a
                      href={postContent}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-center gap-2 break-all text-sm text-cyan-300 hover:text-cyan-200"
                    >
                      <Link2 className="h-4 w-4 shrink-0" />
                      <span className="truncate">{getHostname(postContent)}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span className="sr-only">
                        {t("community.drawer.openLink", "Open link")}
                      </span>
                    </a>
                  ) : postContent ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-200">
                      {postContent}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      {t(
                        "community.drawer.noContent",
                        "No post content was provided.",
                      )}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/5 bg-[#1E1E1E] p-5">
              <SectionHeading icon={<Flag className="h-4 w-4" />}>
                {t("community.drawer.flagDetails", "Flag details")}
              </SectionHeading>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <MetaLabel>{t("community.table.reporter", "Reporter")}</MetaLabel>
                  <MetaValue>
                    <span className="flex min-w-0 items-center gap-2">
                      <CommunityAvatar
                        name={reporter}
                        src={flag.reporter?.profilePictureUrl}
                        className="h-7 w-7"
                      />
                      <span className="truncate">{reporter}</span>
                    </span>
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.drawer.reportedAt", "Reported at")}</MetaLabel>
                  <MetaValue>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-gray-500" />
                      {formatDateTime(flag.createdAt)}
                    </span>
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.priorityLabel", "Priority")}</MetaLabel>
                  <MetaValue>
                    <FlagPriorityBadge priority={flag.priority} />
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("common.status", "Status")}</MetaLabel>
                  <MetaValue>
                    <FlagStatusBadge status={flag.status} />
                  </MetaValue>
                </div>

                <div className="sm:col-span-2">
                  <MetaLabel>
                    {t("community.drawer.descriptionLabel", "Reporter description")}
                  </MetaLabel>
                  <MetaValue>
                    {flag.description?.trim() ? (
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-300">
                        {flag.description}
                      </p>
                    ) : (
                      <span className="text-gray-500">
                        {t(
                          "community.drawer.noDescription",
                          "No description was provided.",
                        )}
                      </span>
                    )}
                  </MetaValue>
                </div>

                <div className="sm:col-span-2">
                  <MetaLabel>{t("community.drawer.notes", "Internal notes")}</MetaLabel>
                  <MetaValue>
                    {flag.notes?.trim() ? (
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-300">
                        {flag.notes}
                      </p>
                    ) : (
                      <span className="text-gray-500">
                        {t("community.drawer.noNotes", "No notes yet.")}
                      </span>
                    )}
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.drawer.reviewedAt", "Reviewed at")}</MetaLabel>
                  <MetaValue>
                    {flag.reviewedAt ? (
                      formatDateTime(flag.reviewedAt)
                    ) : (
                      <span className="text-gray-500">
                        {t(
                          "community.drawer.notReviewed",
                          "Not reviewed yet",
                        )}
                      </span>
                    )}
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.drawer.postAuthor", "Post author")}</MetaLabel>
                  <MetaValue>
                    <span className="flex min-w-0 items-center gap-2">
                      <User className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                      <span className="truncate">{postAuthor}</span>
                    </span>
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.drawer.postId", "Post ID")}</MetaLabel>
                  <MetaValue>
                    <span className="break-all font-mono text-[11px] text-gray-400">
                      {post?.id ?? flag.targetId}
                    </span>
                  </MetaValue>
                </div>

                <div>
                  <MetaLabel>{t("community.drawer.flagId", "Flag ID")}</MetaLabel>
                  <MetaValue>
                    <span className="break-all font-mono text-[11px] text-gray-400">
                      {flag.id}
                    </span>
                  </MetaValue>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-white/5 bg-[#1E1E1E] p-5">
              <SectionHeading icon={<ShieldAlert className="h-4 w-4" />}>
                {t("community.drawer.moderation", "Moderation")}
              </SectionHeading>

              {canModerate ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAction("approved")}
                    className={`${actionButtonClass} border-emerald-400/25 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15`}
                  >
                    <Check className="h-4 w-4" />
                    {t("community.actions.approve", "Approve")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction("reviewed")}
                    className={`${actionButtonClass} border-sky-400/25 bg-sky-400/10 text-sky-200 hover:bg-sky-400/15`}
                  >
                    <Eye className="h-4 w-4" />
                    {t("community.actions.markReviewed", "Mark reviewed")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction("dismissed")}
                    className={`${actionButtonClass} border-white/10 bg-white/[0.04] text-gray-200 hover:bg-white/[0.07]`}
                  >
                    <X className="h-4 w-4" />
                    {t("community.actions.dismiss", "Dismiss")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction("warn_user")}
                    className={`${actionButtonClass} border-amber-400/25 bg-amber-400/10 text-amber-200 hover:bg-amber-400/15`}
                  >
                    <Bell className="h-4 w-4" />
                    {t("community.actions.warnUser", "Warn user")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAction("removed")}
                    className={`${actionButtonClass} border-red-400/25 bg-red-400/10 text-red-200 hover:bg-red-400/15 sm:col-span-2`}
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("community.actions.remove", "Remove post")}
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <p className="text-sm leading-relaxed text-amber-100/80">
                    {t(
                      "community.actions.permissionDenied",
                      "You do not have permission to moderate community posts.",
                    )}
                  </p>
                </div>
              )}
            </section>
          </div>
        </aside>
      </div>

      {action && (
        <CommunityActionDialog
          key={action}
          flag={flag}
          action={action}
          onClose={() => setAction(null)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
};

export default CommunityReviewDrawer;
