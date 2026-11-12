import { PermissionGate } from "@/features/shared";
import { AllContributorsFeature } from "@/features/users/contributors";

const CONTRIBUTOR_STATUSES = [
  "all",
  "approved",
  "pending",
  "rejected",
  "suspended",
];

export default async function AllContributorsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const initialStatus =
    status && CONTRIBUTOR_STATUSES.includes(status) ? status : "all";

  return (
    <PermissionGate permission="view_user">
      <AllContributorsFeature initialStatus={initialStatus} />
    </PermissionGate>
  );
}
