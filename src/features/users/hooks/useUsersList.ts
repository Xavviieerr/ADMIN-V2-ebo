"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useDebounce } from "use-debounce";
import {
  useGetAdminUsersQuery,
  useGetContributorsQuery,
} from "@/slice/requestSlice";
import { usePermissions } from "@/hooks/usePermissions";
import { getUserList, clampPage } from "../utils/listHelpers";
import {
  DEFAULT_ROLE_FILTER,
  STORAGE_KEY_USERS_PAGE,
  STORAGE_KEY_USERS_ROLE,
  STORAGE_KEY_USERS_SEARCH,
  STORAGE_KEY_USERS_STATUS,
  STORAGE_KEY_USERS_SORT_BY,
  STORAGE_KEY_USERS_SORT_ORDER,
  STORAGE_KEY_CONTRIBUTOR_STATUS,
  STORAGE_KEY_CONTRIBUTOR_SORT_BY,
  STORAGE_KEY_CONTRIBUTOR_SORT_ORDER,
  STORAGE_KEY_ACTIVE_VIEW,
  CONTRIBUTOR_SORT_DIR,
  USERS_LIST_LIMIT,
  USERS_SEARCH_DEBOUNCE_MS,
  sanitizeRoleFilter,
} from "../constants";
import {
  usePersistedString,
  usePersistedInt,
  writeBulkStorage,
  readStorage,
  readStorageInt,
} from "./usePersistedState";

const ADMIN_ALLOWED_ROLES = new Set(["user", "contributors"]);

export type ActiveView = "users" | "contributors";

export type UseUsersListOptions = {
  initialView?: ActiveView;
  initialStatus?: string;
};

export function useUsersList(options: UseUsersListOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { hasPermission, isSuperAdmin } = usePermissions();
  const isAdmin = hasPermission("view_user");
  const hasInitialFilter =
    options.initialView !== undefined || options.initialStatus !== undefined;

  const [searchTerm, setSearchTerm] = usePersistedString(
    STORAGE_KEY_USERS_SEARCH,
    "",
    hasInitialFilter ? "" : undefined,
  );
  const [page, setPage] = usePersistedInt(
    STORAGE_KEY_USERS_PAGE,
    1,
    hasInitialFilter ? 1 : undefined,
  );
  const [roleFilter, setRoleFilter] = usePersistedString(STORAGE_KEY_USERS_ROLE, DEFAULT_ROLE_FILTER);
  // The users and contributor views keep completely separate status/sort state
  // so switching tabs never leaks one view's filters into the other.
  const [usersStatusFilter, setUsersStatusFilter] = usePersistedString(
    STORAGE_KEY_USERS_STATUS,
    "all",
    options.initialView === "contributors" ? undefined : options.initialStatus,
  );
  const [contributorStatusFilter, setContributorStatusFilter] = usePersistedString(
    STORAGE_KEY_CONTRIBUTOR_STATUS,
    "pending",
    options.initialView === "contributors" ? options.initialStatus : undefined,
  );
  const [usersSortBy, setUsersSortBy] = usePersistedString(STORAGE_KEY_USERS_SORT_BY, "");
  const [contributorSortBy, setContributorSortBy] = usePersistedString(
    STORAGE_KEY_CONTRIBUTOR_SORT_BY,
    "",
  );
  const [usersSortOrder, setUsersSortOrder] = usePersistedString(
    STORAGE_KEY_USERS_SORT_ORDER,
    "ASC",
  );
  const [contributorSortOrder, setContributorSortOrder] = usePersistedString(
    STORAGE_KEY_CONTRIBUTOR_SORT_ORDER,
    "ASC",
  );
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (options.initialView) return options.initialView;
    const stored = readStorage(STORAGE_KEY_ACTIVE_VIEW, "users");
    return stored === "contributors" ? "contributors" : "users";
  });

  useEffect(() => {
    if (options.initialView) setActiveView(options.initialView);
    if (options.initialStatus) {
      if (options.initialView === "contributors") {
        setContributorStatusFilter(options.initialStatus);
      } else {
        setUsersStatusFilter(options.initialStatus);
      }
    }
  }, [
    options.initialView,
    options.initialStatus,
    setContributorStatusFilter,
    setUsersStatusFilter,
  ]);

  // For non-super admins, restrict to user-only roles
  const sanitizedRole = sanitizeRoleFilter(roleFilter);
  const effectiveRoleFilter = isSuperAdmin
    ? sanitizedRole
    : ADMIN_ALLOWED_ROLES.has(sanitizedRole)
      ? sanitizedRole
      : "user";

  const [debouncedSearch] = useDebounce(searchTerm.trim(), USERS_SEARCH_DEBOUNCE_MS);

  const isContributorsView = activeView === "contributors";

  // Values exposed to the UI always reflect the active tab.
  const statusFilter = isContributorsView ? contributorStatusFilter : usersStatusFilter;
  const sortBy = isContributorsView ? contributorSortBy : usersSortBy;
  const sortOrder = isContributorsView ? contributorSortOrder : usersSortOrder;

  // Keep each tab's status value valid for its own vocabulary.
  useEffect(() => {
    if (!["all", "active", "pending", "suspended", "inactive"].includes(usersStatusFilter)) {
      setUsersStatusFilter("all");
    }
  }, [usersStatusFilter, setUsersStatusFilter]);

  useEffect(() => {
    if (!["all", "pending", "approved", "rejected", "suspended"].includes(contributorStatusFilter)) {
      setContributorStatusFilter("pending");
    }
  }, [contributorStatusFilter, setContributorStatusFilter]);

  const {
    data: users,
    isFetching: isUsersFetching,
    isError: isUsersError,
    error: usersError,
    refetch: refetchUsers,
  } = useGetAdminUsersQuery(
    {
      search: debouncedSearch,
      limit: USERS_LIST_LIMIT,
      page,
      role: effectiveRoleFilter,
      status: usersStatusFilter,
      sortBy: usersSortBy || undefined,
      sortOrder: usersSortBy ? usersSortOrder : undefined,
    },
    { skip: isContributorsView },
  );

  const {
    data: contributorsData,
    isFetching: isContributorsFetching,
    isError: isContributorsError,
    error: contributorsError,
    refetch: refetchContributors,
  } = useGetContributorsQuery(
    {
      page,
      limit: USERS_LIST_LIMIT,
      sortBy: contributorSortBy || undefined,
      status: contributorStatusFilter,
      sortDir: contributorSortBy ? contributorSortOrder : undefined,
    },
    { skip: !isContributorsView },
  );

  const isFetching = isContributorsView ? isContributorsFetching : isUsersFetching;
  const isError = isContributorsView ? isContributorsError : isUsersError;
  const error = isContributorsView ? contributorsError : usersError;
  const refetch = isContributorsView ? refetchContributors : refetchUsers;

  const contributorList = contributorsData?.data?.items ?? [];
  const contributorsPagination = contributorsData?.data
    ? {
        page: contributorsData.data.page || 1,
        totalPages: contributorsData.data.totalPages || 1,
        totalItems: contributorsData.data.total || 0,
        hasNext: contributorsData.data.hasNext || false,
        hasPrev: contributorsData.data.hasPrev || false,
      }
    : null;

  const pagination = isContributorsView
    ? contributorsPagination
    : users?.data
      ? {
          page: users.data.page || 1,
          totalPages: users.data.totalPages || 1,
          totalItems: users.data.total || 0,
          hasNext: users.data.hasNext || false,
          hasPrev: users.data.hasPrev || false,
        }
      : null;

  const userList = isContributorsView ? [] : getUserList(users?.data);

  // Clamp page when result set shrinks
  useEffect(() => {
    if (pagination && page > pagination.totalPages) {
      setPage(clampPage(page, pagination.totalPages));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination?.totalPages, page, setPage]);

  // Save/restore page before search
  const pageBeforeSearch = useRef<number>(1);

  useEffect(() => {
    const storedSearch = readStorage(STORAGE_KEY_USERS_SEARCH, "");
    if (!storedSearch.trim()) {
      const storedPage = readStorageInt(STORAGE_KEY_USERS_PAGE, 1);
      pageBeforeSearch.current = storedPage;
    }
  }, []);

  // Restore state on navigation, unless the URL supplied an initial view/filter.
  useEffect(() => {
    if (hasInitialFilter) return;
    if (pathname === "/users") {
      const storedSearch = readStorage(STORAGE_KEY_USERS_SEARCH, "");
      if (storedSearch !== searchTerm) setSearchTerm(storedSearch);
      const storedPage = readStorageInt(STORAGE_KEY_USERS_PAGE, 1);
      if (storedPage !== page) setPage(storedPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hasInitialFilter]);

  // Reset on nav-click event
  useEffect(() => {
    const handleNavClick = (event: Event) => {
      const clickedHref = (event as CustomEvent).detail?.href;
      if (clickedHref === "/users") {
        setPage(1);
      }
    };
    window.addEventListener("nav-click", handleNavClick);
    return () => window.removeEventListener("nav-click", handleNavClick);
  }, [setPage]);

  const handleSearchText = (newSearchTerm: string) => {
    const wasSearching = searchTerm.trim().length > 0;
    const willSearch = newSearchTerm.trim().length > 0;

    if (!wasSearching && willSearch) {
      pageBeforeSearch.current = page;
    }

    if (wasSearching && !willSearch) {
      setPage(pageBeforeSearch.current);
    } else if (willSearch) {
      setPage(1);
    }

    setSearchTerm(newSearchTerm);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleSearchText(event.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setPage(pageBeforeSearch.current);
  };

  const resetAllFilters = () => {
    const defaultRole = isSuperAdmin ? DEFAULT_ROLE_FILTER : "user";
    setSearchTerm("");
    setRoleFilter(defaultRole);
    setUsersStatusFilter("all");
    setContributorStatusFilter("pending");
    setUsersSortBy("");
    setContributorSortBy("");
    setUsersSortOrder("ASC");
    setContributorSortOrder("ASC");
    setPage(1);
    writeBulkStorage([
      [STORAGE_KEY_USERS_PAGE, "1"],
      [STORAGE_KEY_USERS_SEARCH, ""],
      [STORAGE_KEY_USERS_ROLE, defaultRole],
      [STORAGE_KEY_USERS_STATUS, "all"],
      [STORAGE_KEY_USERS_SORT_BY, ""],
      [STORAGE_KEY_USERS_SORT_ORDER, "ASC"],
      [STORAGE_KEY_CONTRIBUTOR_STATUS, "pending"],
      [STORAGE_KEY_CONTRIBUTOR_SORT_BY, ""],
      [STORAGE_KEY_CONTRIBUTOR_SORT_ORDER, "ASC"],
    ]);
  };

  const handleRoleFilterChange = (value: string) => {
    if (value === "contributors") {
      setActiveView("contributors");
      setPage(1);
      writeBulkStorage([
        [STORAGE_KEY_ACTIVE_VIEW, "contributors"],
        [STORAGE_KEY_USERS_PAGE, "1"],
      ]);
      return;
    }

    setActiveView("users");
    writeBulkStorage([[STORAGE_KEY_ACTIVE_VIEW, "users"]]);
    setRoleFilter(sanitizeRoleFilter(value));
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    if (isContributorsView) setContributorStatusFilter(value);
    else setUsersStatusFilter(value);
    setPage(1);
  };

  const handleSortByChange = (value: string) => {
    if (isContributorsView) {
      setContributorSortBy(value);
      setContributorSortOrder(value ? CONTRIBUTOR_SORT_DIR[value] ?? "ASC" : "ASC");
    } else {
      setUsersSortBy(value);
      setUsersSortOrder("ASC");
    }
    setPage(1);
  };

  const handleSortOrderChange = (value: string) => {
    if (isContributorsView) setContributorSortOrder(value);
    else setUsersSortOrder(value);
    setPage(1);
  };

  const handleViewUser = (userId: string, contributorId?: string) => {
    writeBulkStorage([
      [STORAGE_KEY_USERS_PAGE, page.toString()],
      [STORAGE_KEY_USERS_SEARCH, searchTerm],
      [STORAGE_KEY_USERS_ROLE, roleFilter],
      [STORAGE_KEY_USERS_STATUS, usersStatusFilter],
      [STORAGE_KEY_USERS_SORT_BY, usersSortBy],
      [STORAGE_KEY_USERS_SORT_ORDER, usersSortOrder],
      [STORAGE_KEY_CONTRIBUTOR_STATUS, contributorStatusFilter],
      [STORAGE_KEY_CONTRIBUTOR_SORT_BY, contributorSortBy],
      [STORAGE_KEY_CONTRIBUTOR_SORT_ORDER, contributorSortOrder],
      [STORAGE_KEY_ACTIVE_VIEW, activeView],
    ]);
    const params = new URLSearchParams();
    if (isContributorsView || contributorId) {
      params.set("role", "contributor");
      if (contributorId) params.set("contributorId", contributorId);
    }
    const queryString = params.toString();
    router.push(`/users/${userId}${queryString ? `?${queryString}` : ""}`);
  };

  const goToPage = (next: number) => {
    setPage((prev) => {
      const target = Number.isFinite(next) ? Math.floor(next) : prev;
      return pagination ? clampPage(target, pagination.totalPages) : Math.max(target, 1);
    });
  };

  return {
    searchTerm,
    page,
    roleFilter,
    statusFilter,
    sortBy,
    sortOrder,
    activeView,
    userList,
    contributorList,
    pagination,
    isFetching,
    isError,
    error,
    refetch,
    hasPermission,
    isSuperAdmin,
    isAdmin,
    handleSearchChange,
    handleSearchText,
    clearSearch,
    resetAllFilters,
    handleRoleFilterChange,
    handleStatusFilterChange,
    handleSortByChange,
    handleSortOrderChange,
    handleViewUser,
    handleNext: () => goToPage(page + 1),
    handlePrev: () => goToPage(page - 1),
    goToPage,
  };
}
