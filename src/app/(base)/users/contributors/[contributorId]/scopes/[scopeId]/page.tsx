import { PermissionGate } from "@/features/shared";
import { ScopeContributionsFeature } from "@/features/users/contributors";

export default async function ScopeContributionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ contributorId: string; scopeId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ contributorId, scopeId }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);

  return (
    <PermissionGate permission="view_user">
      <ScopeContributionsFeature
        contributorId={contributorId}
        scopeId={scopeId}
        searchParams={resolvedSearchParams}
      />
    </PermissionGate>
  );
}
