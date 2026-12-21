import {
  fetchAdminData,
  fetchUserData,
} from "@/features/users/api/fetchUserDetail";

/**
 * Resolve a folktale actor ID to a display name without refetching the record.
 * `GET /folktales/admin/{id}` does not increment views, but actor lookups keep
 * detail reads to one request per page load.
 */
export async function resolveFolktaleActorName(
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
