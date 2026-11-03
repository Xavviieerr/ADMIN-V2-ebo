import {
  fetchAdminData,
  fetchUserData,
} from "@/features/users/api/fetchUserDetail";

/**
 * Resolve a customs actor ID to a display name without refetching the custom.
 * `GET /customs/{id}` increments viewCount, so actors are looked up through the
 * existing admin user endpoints instead.
 */
export async function resolveCustomActorName(
  id: string | null | undefined,
): Promise<string | null> {
  const actorId = id?.trim();
  if (!actorId) return null;

  const [userData, adminData] = await Promise.all([
    fetchUserData(actorId),
    fetchAdminData(actorId),
  ]);

  const user = userData ?? adminData?.user;
  if (!user) return null;

  const fullName = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || user.username?.trim() || user.email?.trim() || null;
}
