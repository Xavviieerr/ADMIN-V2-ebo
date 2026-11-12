import { PermissionGate } from "@/features/shared";
import { ScopeContributionsFeature } from "@/features/users/contributors";

export default async function ScopeContributionsPage({
  params,
}: {
  params: Promise<{ contributorId: string; scopeId: string }>;
}) {
  const { contributorId, scopeId } = await params;

  return (
    <PermissionGate permission="view_user">
      <ScopeContributionsFeature
        contributorId={contributorId}
        scopeId={scopeId}
      />
    </PermissionGate>
  );
}
