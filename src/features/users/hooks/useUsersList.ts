"use client";

import { useEffect, useRef } from "react";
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
  RESTRICTED_ROLE_FILTER,
  STORAGE_KEY_USERS_PAGE,
  STORAGE_KEY_USERS_ROLE,
  STORAGE_KEY_USERS_SEARCH,
  STORAGE_KEY_USERS_STATUS,
  STORAGE_KEY_USERS_SORT_BY,
  STORAGE_KEY_USERS_SORT_ORDER,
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

const ADMIN_ALLOWED_ROLES = new Set(["user", "contributor", "moderator"]);

export type UseUsersListOptions = {
  initialRole?: string;
  initialStatus?: string;
};

/**
 * Single source of truth for the users page. The role filter doubles as the
 * tab selector: selecting "contributor" switches the page to the approved
 * contributors view, every other role shows the filtered users list.
 */
export function useUsersList(options: UseUsersListOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { hasPermission, isSuperAdmin } = usePermissions();
  const isAdmin = hasPermission("view_user");
  const hasInitialFilter =
    options.initialRole !== undefined || options.initialStatus !== undefined;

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
  const [roleFilter, setRoleFilter] = usePersistedString(
    STORAGE_KEY_USERS_ROLE,
    isSuperAdmin ? DEFAULT_ROLE_FILTER : RESTRICTED_ROLE_FILTER,
    options.initialRole,
  );
  const [usersStatusFilter, setUsersStatusFilter] = usePersistedString(
    STORAGE_KEY_USERS_STATUS,
    "all",
    options.initialStatus,
  );
  const [usersSortBy, setUsersSortBy] = usePersistedString(
    STORAGE_KEY_USERS_SORT_BY,
    "",
  );
  const [usersSortOrder, setUsersSortOrder] = usePersistedString(
    STORAGE_KEY_USERS_SORT_ORDER,
    "ASC",
  );

  useEffect(() => {
    if (options.initialRole) {
      setRoleFilter(sanitizeRoleFilter(options.initialRole));
    }
    if (options.initialStatus) {
      setUsersStatusFilter(options.initialStatus);
    }
  }, [options.initialRole, options.initialStatus, setRoleFilter, setUsersStatusFilter]);

  // For non-super admins, restrict to non-admin roles.
  const sanitizedRole = sanitizeRoleFilter(roleFilter);
  const effectiveRoleFilter = isSuperAdmin
    ? sanitizedRole
    : ADMIN_ALLOWED_ROLES.has(sanitizedRole)
      ? sanitizedRole
      : RESTRICTED_ROLE_FILTER;

  // Restricted admins cannot select admin roles; fall back to a visible pill.
  useEffect(() => {
    if (!isSuperAdmin && !ADMIN_ALLOWED_ROLES.has(sanitizedRole)) {
      setRoleFilter(RESTRICTED_ROLE_FILTER);
    }
  }, [isSuperAdmin, sanitizedRole, setRoleFilter]);

  const [debouncedSearch] = useDebounce(
    searchTerm.trim(),
    USERS_SEARCH_DEBOUNCE_MS,
  );

  const isContributorsView = sanitizedRole === "contributor";

  // Keep the users status value valid for its own vocabulary.
  useEffect(() => {
    if (
      !["all", "active", "pending", "suspended", "inactive"].includes(
        usersStatusFilter,
      )
    ) {
      setUsersStatusFilter("all");
    }
  }, [usersStatusFilter, setUsersStatusFilter]);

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

  // The contributors view is approved-only and intentionally has no filters.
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
      status: "approved",
    },
    { skip: !isContributorsView },
  );

  const isFetching = isContributorsView
    ? isContributorsFetching
    : isUsersFetching;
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

  // Restore state on navigation, unless the URL supplied an initial filter.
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
    const defaultRole = isSuperAdmin ? DEFAULT_ROLE_FILTER : RESTRICTED_ROLE_FILTER;
    setSearchTerm("");
    setRoleFilter(defaultRole);
    setUsersStatusFilter("all");
    setUsersSortBy("");
    setUsersSortOrder("ASC");
    setPage(1);
    writeBulkStorage([
      [STORAGE_KEY_USERS_PAGE, "1"],
      [STORAGE_KEY_USERS_SEARCH, ""],
      [STORAGE_KEY_USERS_ROLE, defaultRole],
      [STORAGE_KEY_USERS_STATUS, "all"],
      [STORAGE_KEY_USERS_SORT_BY, ""],
      [STORAGE_KEY_USERS_SORT_ORDER, "ASC"],
    ]);
  };

  const handleRoleFilterChange = (value: string) => {
    setRoleFilter(sanitizeRoleFilter(value));
    setPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setUsersStatusFilter(value);
    setPage(1);
  };

  const handleSortByChange = (value: string) => {
    setUsersSortBy(value);
    setUsersSortOrder("ASC");
    setPage(1);
  };

  const handleSortOrderChange = (value: string) => {
    setUsersSortOrder(value);
    setPage(1);
  };

  const handleViewUser = (userId: string, contributorId?: string) => {
    if (contributorId) {
      router.push(`/users/contributors/${contributorId}`);
      return;
    }
    if (isContributorsView) return;

    writeBulkStorage([
      [STORAGE_KEY_USERS_PAGE, page.toString()],
      [STORAGE_KEY_USERS_SEARCH, searchTerm],
      [STORAGE_KEY_USERS_ROLE, roleFilter],
      [STORAGE_KEY_USERS_STATUS, usersStatusFilter],
      [STORAGE_KEY_USERS_SORT_BY, usersSortBy],
      [STORAGE_KEY_USERS_SORT_ORDER, usersSortOrder],
    ]);
    router.push(`/users/${userId}`);
  };

  const goToPage = (next: number) => {
    setPage((prev) => {
      const target = Number.isFinite(next) ? Math.floor(next) : prev;
      return pagination
        ? clampPage(target, pagination.totalPages)
        : Math.max(target, 1);
    });
  };

  return {
    searchTerm,
    page,
    roleFilter,
    statusFilter: usersStatusFilter,
    sortBy: usersSortBy,
    sortOrder: usersSortOrder,
    isContributorsView,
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
