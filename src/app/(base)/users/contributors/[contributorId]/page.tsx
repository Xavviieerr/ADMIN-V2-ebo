import { PermissionGate } from "@/features/shared";
import { ContributorDetailFeature } from "@/features/users/contributors";

export default async function ContributorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ contributorId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { contributorId } = await params;
  const { tab } = await searchParams;

  return (
    <PermissionGate permission="view_user">
      <ContributorDetailFeature
        contributorId={contributorId}
        initialTab={tab === "scopes" ? "scopes" : "profile"}
      />
    </PermissionGate>
  );
}
