import {
  fetchAdminData,
  fetchUserData,
} from "@/features/users/api/fetchUserDetail";

/**
 * Resolve an expression actor ID to a display name without exposing raw IDs.
 * Uses the existing admin user endpoints, matching the customs/folktales
 * actor resolution pattern.
 */
export async function resolveExpressionActorName(
  id: string | null | undefined,
): Promise<string | null> {
  const actorId = id?.trim();
  if (!actorId) return null;

  try {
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
  } catch {
    return null;
  }
}
