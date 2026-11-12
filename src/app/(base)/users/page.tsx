import { PermissionGate } from "@/features/shared";
import { UserManagementFeature } from "@/features/users";
import { fetchUserStats } from "@/features/users/api/fetchUserStats";

export const dynamic = "force-dynamic";

const USER_STATUSES = [
  "all",
  "active",
  "pending",
  "suspended",
  "inactive",
  "approved",
  "rejected",
];

const CONTRIBUTOR_STATUSES = [
  "all",
  "approved",
  "pending",
  "rejected",
  "suspended",
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; view?: string; status?: string }>;
}) {
  const [{ role, view, status }, data] = await Promise.all([
    searchParams,
    fetchUserStats(),
  ]);

  const requestedRole = role ?? (view === "contributors" ? "contributor" : undefined);
  const initialRole = requestedRole === "contributors" ? "contributor" : requestedRole;
  const allowedStatuses =
    initialRole === "contributor" ? CONTRIBUTOR_STATUSES : USER_STATUSES;
  const initialStatus =
    status && allowedStatuses.includes(status) ? status : undefined;

  return (
    <PermissionGate permission="view_user">
      <UserManagementFeature
        data={data}
        initialRole={initialRole}
        initialStatus={initialStatus}
      />
    </PermissionGate>
  );
}
