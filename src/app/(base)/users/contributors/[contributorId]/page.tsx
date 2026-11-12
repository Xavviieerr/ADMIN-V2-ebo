import { PermissionGate } from "@/features/shared";
import { ContributorDetailFeature } from "@/features/users/contributors";

export default async function ContributorDetailPage({
  params,
}: {
  params: Promise<{ contributorId: string }>;
}) {
  const { contributorId } = await params;

  return (
    <PermissionGate permission="view_user">
      <ContributorDetailFeature contributorId={contributorId} />
    </PermissionGate>
  );
}
