"use client";

import { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Check, Eye, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { PermissionGate, StatusCard } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetAdminUsersQuery,
  useGetAllWordsQuery,
  useGetRecentModerationQuery,
  useModerateRecentItemMutation,
} from "@/slice/requestSlice";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/errorHandler";
import type {
  ModerationItem,
  ModerationType,
  RecentModerationRecord,
} from "../types";
import {
  DISABLED_MODERATION_TYPES,
  MODERATION_TYPES,
} from "../constants";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

const PAGE_SIZE = 6;
const FETCH_LIMIT = 100;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

type SubmitterInfo = { name?: string; id?: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Some endpoints return the submitter as an object, while the `/recent`
 * endpoints only expose the author's ID. Handle both shapes here and resolve
 * IDs against the user directory later.
 */
function objectSubmitter(value: unknown): SubmitterInfo | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    return UUID_PATTERN.test(trimmed)
      ? { id: trimmed }
      : { name: trimmed };
  }

  if (!value || typeof value !== "object") return null;

  const raw = value as Record<string, unknown>;
  const nested =
    raw.user && typeof raw.user === "object"
      ? (raw.user as Record<string, unknown>)
      : raw;

  const username = text(nested.username) || text(raw.username);
  const first = text(nested.firstName);
  const last = text(nested.lastName);
  const name =
    username ||
    [first, last].filter(Boolean).join(" ").trim() ||
    text(nested.fullName) ||
    text(nested.displayName) ||
    text(nested.name);
  const id = text(raw.id) || text(nested.id) || undefined;

  return name || id ? { name: name || undefined, id } : null;
}

/**
 * Read the submitter from the author object when present, otherwise fall back
 * to the author ID exposed by the `/recent` endpoints. If neither exists, the
 * UI renders nothing.
 */
function resolveSubmitter(record: RecentModerationRecord): SubmitterInfo {
  const raw = record as Record<string, unknown>;

  for (const key of [
    "createdBy",
    "created_by",
    "submittedBy",
    "submitted_by",
    "author",
    "user",
    "contributor",
    "creator",
  ]) {
    const info = objectSubmitter(raw[key]);
    if (info?.name || info?.id) return info;
  }

  const name =
    text(raw.createdByUsername) ||
    text(raw.submittedByUsername) ||
    text(raw.createdByName) ||
    text(raw.submittedByName) ||
    text(raw.authorName);

  const id =
    text(raw.createdById) ||
    text(raw.created_by_id) ||
    text(raw.submittedById) ||
    text(raw.submitted_by_id) ||
    text(raw.suggestedById) ||
    text(raw.suggested_by_id);

  return { name: name || undefined, id: id || undefined };
}

function normalizeRecord(
  type: ModerationType,
  record: RecentModerationRecord,
): ModerationItem {
  const title =
    type === "word"
      ? text(record.ota)
      : type === "customs"
        ? text(record.title) || text(record.localTitle)
        : type === "places"
          ? text(record.name)
          : type === "names"
            ? text(record.name)
            : text(record.fullName);
  const subtitle =
    type === "word"
      ? text(record.erevwe)
      : type === "customs"
        ? text(record.localTitle)
        : type === "places"
          ? text(record.type)
          : type === "names"
            ? text(record.meaning) || text(record.pronunciation)
            : text(record.occupation) || text(record.era);
  const submitter = resolveSubmitter(record);

  return {
    key: `${type}:${record.id}`,
    type,
    id: record.id,
    title: title || "—",
    subtitle,
    status: record.status || "pending",
    createdAt: record.createdAt || "",
    submitterName: submitter.name,
    submitterId: submitter.id,
    raw: record,
  };
}

/** Stable, render-safe hash so the mixed queue never reshuffles mid-session. */
function hashKey(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Round-robin across types so consecutive rows come from different sections. */
function mixItems(buckets: ModerationItem[][]): ModerationItem[] {
  const sorted = buckets.map((bucket) =>
    [...bucket].sort((a, b) => hashKey(a.key) - hashKey(b.key)),
  );
  const remaining = sorted.map((bucket) => bucket.length);
  const mixed: ModerationItem[] = [];

  while (remaining.some((count) => count > 0)) {
    sorted.forEach((bucket, index) => {
      if (remaining[index] > 0) {
        mixed.push(bucket[bucket.length - remaining[index]]);
        remaining[index] -= 1;
      }
    });
  }

  return mixed;
}

function shortDate(value?: string): string {
  return value ? moment(value).format("MMM D, YYYY") : "—";
}

function SubmitterName({ name }: { name?: string }) {
  if (!name) return null;

  return (
    <span className="truncate" title={name}>
      {name}
    </span>
  );
}

const ModerationQueue = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, isSuperAdmin } = usePermissions();
  const [selectedType, setSelectedType] = useState<"all" | ModerationType>(
    "all",
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reason, setReason] = useState("");
  const [actionError, setActionError] = useState("");

  const canView = (permission: string) =>
    isSuperAdmin || hasPermission(permission);
  const visibleTypes = MODERATION_TYPES.filter((type) =>
    canView(type.viewPermission),
  );

  const wordsQuery = useGetRecentModerationQuery(
    { type: "word", limit: FETCH_LIMIT },
    { skip: !canView("view_word") },
  );
  const customsQuery = useGetRecentModerationQuery(
    { type: "customs", limit: FETCH_LIMIT },
    { skip: !canView("view_custom") },
  );
  const placesQuery = useGetRecentModerationQuery(
    { type: "places", limit: FETCH_LIMIT },
    { skip: !canView("view_place") },
  );
  const namesQuery = useGetRecentModerationQuery(
    { type: "names", limit: FETCH_LIMIT },
    { skip: !canView("view_name") },
  );
  const figuresQuery = useGetRecentModerationQuery(
    { type: "figures", limit: FETCH_LIMIT },
    { skip: !canView("view_figure") },
  );
  const [moderateItem, { isLoading: isModerating }] =
    useModerateRecentItemMutation();

  const usersQuery = useGetAdminUsersQuery(
    { limit: 500, page: 1 },
    { skip: !canView("view_user") },
  );
  const wordAuthorsQuery = useGetAllWordsQuery(
    { limit: 100, page: 1 },
    { skip: !canView("view_word") },
  );

  const submitterNamesById = new Map<string, string>();
  for (const user of usersQuery.data?.data?.items ?? []) {
    const name =
      text(user.username) ||
      [text(user.firstName), text(user.lastName)]
        .filter(Boolean)
        .join(" ")
        .trim();
    if (name) submitterNamesById.set(user.id, name);
  }

  const submitterNamesByWordId = new Map<string, string>();
  for (const word of wordAuthorsQuery.data?.data?.data ?? []) {
    const author = word.createdBy;
    const name =
      text(author?.username) ||
      [text(author?.firstName), text(author?.lastName)]
        .filter(Boolean)
        .join(" ")
        .trim();
    if (name) submitterNamesByWordId.set(word.id, name);
  }

  const getSubmitterName = (item: ModerationItem): string | undefined => {
    if (item.submitterName) return item.submitterName;

    const byUser = item.submitterId
      ? submitterNamesById.get(item.submitterId)
      : undefined;
    if (byUser) return byUser;

    return submitterNamesByWordId.get(item.id);
  };

  const queries = {
    word: wordsQuery,
    customs: customsQuery,
    places: placesQuery,
    names: namesQuery,
    figures: figuresQuery,
  };
  const itemsByType: Record<ModerationType, ModerationItem[]> = {
    word: (wordsQuery.data?.data ?? []).map((record) =>
      normalizeRecord("word", record),
    ),
    customs: (customsQuery.data?.data ?? []).map((record) =>
      normalizeRecord("customs", record),
    ),
    places: (placesQuery.data?.data ?? []).map((record) =>
      normalizeRecord("places", record),
    ),
    names: (namesQuery.data?.data ?? []).map((record) =>
      normalizeRecord("names", record),
    ),
    figures: (figuresQuery.data?.data ?? []).map((record) =>
      normalizeRecord("figures", record),
    ),
  };

  const allItems = mixItems(
    visibleTypes.map((type) => itemsByType[type.key]),
  );
  const allCount = visibleTypes.reduce(
    (total, type) => total + itemsByType[type.key].length,
    0,
  );
  const selectedItems =
    selectedType === "all" ? allItems : itemsByType[selectedType];
  const total = selectedItems.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageItems = selectedItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const selectedItem =
    allItems.find((item) => item.key === selectedKey) ?? null;
  const selectedConfig = selectedItem
    ? MODERATION_TYPES.find((type) => type.key === selectedItem.type)
    : undefined;
  const selectedSubmitterName = selectedItem
    ? getSubmitterName(selectedItem)
    : undefined;
  const selectedQuery =
    selectedType === "all" ? null : queries[selectedType];
  const isLoading =
    selectedType === "all"
      ? Object.values(queries).some((query) => query.isLoading)
      : !!selectedQuery?.isLoading;
  const hasError =
    selectedType === "all"
      ? Object.values(queries).every((query) => query.isError)
      : !!selectedQuery?.isError;
  const showingLabel = t(
    "home.showingMixed",
    "Showing {shown} of {total}",
  )
    .replace("{shown}", String(pageItems.length))
    .replace("{total}", String(total));

  const resetSelection = () => {
    setSelectedKey(null);
    setReason("");
    setActionError("");
  };

  const handleTypeChange = (type: "all" | ModerationType) => {
    setSelectedType(type);
    setPage(1);
    resetSelection();
  };

  const handleSelect = (item: ModerationItem) => {
    setSelectedKey(item.key);
    setReason("");
    setActionError("");
  };

  const handleModerate = async (action: "approve" | "reject") => {
    if (!selectedItem) return;

    if (action === "reject" && !reason.trim()) {
      setActionError(
        t(
          "home.rejectionReasonRequired",
          "Enter a reason before rejecting.",
        ),
      );
      return;
    }

    try {
      await moderateItem({
        type: selectedItem.type,
        id: selectedItem.id,
        action,
        reason: action === "reject" ? reason.trim() : undefined,
      }).unwrap();
      toast.success(
        action === "approve"
          ? t("home.approvedSuccess", "Entry approved.")
          : t("home.rejectedSuccess", "Entry rejected."),
      );
      resetSelection();
      await Promise.all(
        Object.values(queries).map((query) => query.refetch()),
      );
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("home.moderationFailed", "Could not update this entry."),
        ),
      );
    }
  };

  if (visibleTypes.length === 0) return null;

  return (
    <section id="moderation-queue" className="min-w-0">
      <DashboardCard
        title={t("home.moderationQueue", "Moderation queue")}
        action={
          <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
            {selectedItems.length.toLocaleString()}{" "}
            {t("common.pending", "Pending")}
          </span>
        }
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleTypeChange("all")}
            aria-pressed={selectedType === "all"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              selectedType === "all"
                ? "border-foreground/60 bg-foreground/10 text-foreground"
                : "border-gray-txt-50/20 text-gray-txt-50 hover:border-foreground/40 hover:text-white",
            )}
          >
            {t("home.allContentTypes", "All content types")}
            <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[10px] tabular-nums">
              {allCount.toLocaleString()}
            </span>
          </button>

          {visibleTypes.map((type) => (
            <button
              key={type.key}
              type="button"
              onClick={() => handleTypeChange(type.key)}
              aria-pressed={selectedType === type.key}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                selectedType === type.key
                  ? "border-foreground/60 bg-foreground/10 text-foreground"
                  : "border-gray-txt-50/20 text-gray-txt-50 hover:border-foreground/40 hover:text-white",
              )}
            >
              {t(type.labelKey, type.fallback)}
              <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[10px] tabular-nums">
                {itemsByType[type.key].length.toLocaleString()}
              </span>
            </button>
          ))}

          {DISABLED_MODERATION_TYPES.map((type) => (
            <button
              key={type.key}
              type="button"
              disabled
              title={t(
                "home.endpointNotAvailable",
                "Endpoint not available",
              )}
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-gray-txt-50/10 px-3 py-1.5 text-xs font-medium text-gray-txt-50/35"
            >
              {t(type.labelKey, type.fallback)}
              <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[10px]">
                —
              </span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="mt-5 text-xs text-gray-txt-50/70">
            {t("common.loading", "Loading...")}
          </p>
        ) : hasError ? (
          <p className="mt-5 text-xs text-red-300">
            {t(
              "home.moderationLoadError",
              "Could not load the moderation queue.",
            )}
          </p>
        ) : pageItems.length > 0 ? (
          <>
            <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="min-w-0">
                <div className="hidden overflow-hidden lg:block">
                  <table className="w-full table-fixed text-left text-sm">
                    <colgroup>
                      <col style={{ width: "5%" }} />
                      <col style={{ width: "14%" }} />
                      <col style={{ width: "27%" }} />
                      <col style={{ width: "20%" }} />
                      <col style={{ width: "14%" }} />
                      <col style={{ width: "20%" }} />
                    </colgroup>
                    <thead>
                      <tr className="border-b border-gray-txt-50/15 text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                        <th className="pb-3 pr-3 font-medium">
                          <span className="sr-only">
                            {t("home.select", "Select")}
                          </span>
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          {t("home.type", "Type")}
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          {t("home.entry", "Entry")}
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          {t("home.submittedBy", "Submitted by")}
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          {t("home.submitted", "Submitted")}
                        </th>
                        <th className="pb-3 font-medium">
                          {t("common.status", "Status")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageItems.map((item) => {
                        const type = MODERATION_TYPES.find(
                          (entry) => entry.key === item.type,
                        );
                        const isSelected = selectedKey === item.key;
                        const submitterName = getSubmitterName(item);

                        return (
                          <tr
                            key={item.key}
                            onClick={() => handleSelect(item)}
                            className={cn(
                              "cursor-pointer border-b border-gray-txt-50/10 transition-colors last:border-0",
                              isSelected
                                ? "bg-[#F5DEB3]/[0.06]"
                                : "hover:bg-white/[0.03]",
                            )}
                          >
                            <td className="py-3 pr-3">
                              <input
                                type="radio"
                                name="moderation-item"
                                checked={isSelected}
                                onChange={() => handleSelect(item)}
                                aria-label={`${t("home.select", "Select")} ${item.title}`}
                                className="h-3.5 w-3.5 accent-foreground"
                              />
                            </td>
                            <td className="truncate py-3 pr-4 text-xs text-gray-txt-50">
                              {type
                                ? t(type.labelKey, type.fallback)
                                : item.type}
                            </td>
                            <td className="py-3 pr-4">
                              <p className="max-w-[220px] truncate font-medium capitalize text-white">
                                {item.title}
                              </p>
                              {item.subtitle ? (
                                <p className="max-w-[220px] truncate text-xs text-gray-txt-50/70">
                                  {item.subtitle}
                                </p>
                              ) : null}
                            </td>
                            <td className="max-w-[160px] truncate py-3 pr-4 text-xs text-gray-txt-50">
                              <SubmitterName name={submitterName} />
                            </td>
                            <td className="truncate py-3 pr-4 text-xs text-gray-txt-50">
                              {shortDate(item.createdAt)}
                            </td>
                            <td className="py-3">
                              <StatusCard status={item.status} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid gap-3 lg:hidden">
                  {pageItems.map((item) => {
                    const type = MODERATION_TYPES.find(
                      (entry) => entry.key === item.type,
                    );
                    const isSelected = selectedKey === item.key;
                    const submitterName = getSubmitterName(item);

                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={cn(
                          "w-full rounded-xl border p-4 text-left transition-colors",
                          isSelected
                            ? "border-[#F5DEB3]/40 bg-[#F5DEB3]/[0.06]"
                            : "border-gray-txt-50/15 hover:border-[#F5DEB3]/25",
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium capitalize text-white">
                              {item.title}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-txt-50/70">
                              {type
                                ? t(type.labelKey, type.fallback)
                                : item.type}
                              {item.subtitle ? ` · ${item.subtitle}` : ""}
                            </p>
                          </div>
                          <StatusCard status={item.status} />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-txt-50">
                          {submitterName ? (
                            <span className="truncate">
                              <SubmitterName name={submitterName} />
                            </span>
                          ) : (
                            <span />
                          )}
                          <span>{shortDate(item.createdAt)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-txt-50/10 pt-4">
                  <p className="text-xs text-gray-txt-50/70">
                    {showingLabel}
                  </p>
                  {pageCount > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage(Math.max(1, safePage - 1))}
                        className={cn(
                          compactActionClass,
                          "disabled:cursor-not-allowed disabled:opacity-40",
                        )}
                      >
                        {t("common.previous", "Previous")}
                      </button>
                      <span className="text-xs tabular-nums text-gray-txt-50">
                        {safePage} / {pageCount}
                      </span>
                      <button
                        type="button"
                        disabled={safePage >= pageCount}
                        onClick={() =>
                          setPage(Math.min(pageCount, safePage + 1))
                        }
                        className={cn(
                          compactActionClass,
                          "disabled:cursor-not-allowed disabled:opacity-40",
                        )}
                      >
                        {t("common.next", "Next")}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <aside className="min-w-0">
                {selectedItem && selectedConfig ? (
                  <div className="rounded-xl border border-white/10 bg-[#101010] p-4 xl:sticky xl:top-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                        {t(selectedConfig.labelKey, selectedConfig.fallback)}
                      </span>
                      <StatusCard status={selectedItem.status} />
                    </div>

                    <h3 className="mt-3 break-words text-lg font-semibold capitalize text-white">
                      {selectedItem.title}
                    </h3>
                    {selectedItem.subtitle ? (
                      <p className="mt-1 break-words text-xs text-gray-txt-50/70">
                        {selectedItem.subtitle}
                      </p>
                    ) : null}

                    <dl className="mt-4 space-y-2 border-y border-gray-txt-50/10 py-3 text-xs">
                      {selectedSubmitterName ? (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-gray-txt-50/70">
                            {t("home.submittedBy", "Submitted by")}
                          </dt>
                          <dd className="min-w-0 max-w-[180px] text-right text-gray-txt-50">
                            <SubmitterName name={selectedSubmitterName} />
                          </dd>
                        </div>
                      ) : null}
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-gray-txt-50/70">
                          {t("home.submitted", "Submitted")}
                        </dt>
                        <dd className="text-gray-txt-50">
                          {shortDate(selectedItem.createdAt)}
                        </dd>
                      </div>
                    </dl>

                    <label
                      htmlFor="moderation-reason"
                      className="mt-4 block text-xs font-medium text-white"
                    >
                      {t(
                        "home.reasonForRejection",
                        "Reason for rejection or changes",
                      )}
                    </label>
                    <textarea
                      id="moderation-reason"
                      value={reason}
                      onChange={(event) => {
                        setReason(event.target.value);
                        setActionError("");
                      }}
                      rows={3}
                      placeholder={t(
                        "home.reasonPlaceholder",
                        "Explain what needs to change or why this is rejected.",
                      )}
                      className="mt-2 w-full resize-none rounded-lg border border-gray-txt-50/20 bg-[#0F0F0F] px-3 py-2 text-xs text-white outline-none transition-colors placeholder:text-gray-txt-50/40 focus:border-[#F5DEB3]/60"
                    />
                    {actionError ? (
                      <p className="mt-2 text-xs text-red-300">
                        {actionError}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <PermissionGate
                        permission={selectedConfig.moderatePermission}
                      >
                        <button
                          type="button"
                          disabled={isModerating}
                          onClick={() => handleModerate("approve")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-500/15 px-3 py-1.5 text-xs font-medium text-green-300 transition-colors hover:bg-green-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check size={14} />
                          {t("home.approve", "Approve")}
                        </button>
                        <button
                          type="button"
                          disabled={isModerating}
                          onClick={() => handleModerate("reject")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X size={14} />
                          {t("home.reject", "Reject")}
                        </button>
                      </PermissionGate>

                      <PermissionGate
                        permission={selectedConfig.viewPermission}
                      >
                        <Link
                          href={`${selectedConfig.detailPath}/${selectedItem.id}`}
                          className={compactActionClass}
                        >
                          <Eye size={14} />
                          {t("home.viewEntry", "View entry")}
                        </Link>
                      </PermissionGate>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[180px] items-center justify-center rounded-xl border border-dashed border-gray-txt-50/20 p-4 text-center text-xs text-gray-txt-50/70">
                    {t(
                      "home.selectEntry",
                      "Select an entry to review it here.",
                    )}
                  </div>
                )}
              </aside>
            </div>
          </>
        ) : (
          <CardEmptyState
            message={t(
              "home.noItemsWaiting",
              "No items waiting for review",
            )}
            icon={<ShieldCheck size={28} />}
          />
        )}
      </DashboardCard>
    </section>
  );
};

export default ModerationQueue;
