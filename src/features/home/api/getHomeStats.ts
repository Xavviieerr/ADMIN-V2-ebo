import { BASE_URL } from "@/utils/constants";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { HOME_API } from "../constants";
import type { HomeStats } from "../types";
import { normalizeHomeStatsPayload } from "../utils/normalizeHomeStatsPayload";

type HomeStatsResponse = {
  data?: HomeStats;
  error?: string;
};

export async function getHomeStats(): Promise<HomeStatsResponse> {
  try {
    const token = await getServerAccessToken();
    const res = await fetch(`${BASE_URL}${HOME_API.STATS}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return {
        data: undefined,
        error: `Failed to fetch dashboard data: ${res.status}`,
      };
    }

    const json = await res.json();
    const data = normalizeHomeStatsPayload(json);

    return { data };
  } catch {
    return { data: undefined, error: "Failed to fetch dashboard data" };
  }
}
