import { AppEndpointBuilder } from "./types";
import type {
  ModerationType,
  RecentModerationRecord,
  RecentModerationResponse,
  WordRecord,
} from "@/features/home/types";

export type WordSearchResponse = {
  data: {
    data: WordRecord[];
    pagination?: {
      totalItems: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
  message?: string;
};

export const homeEndpoints = (builder: AppEndpointBuilder) => ({
  searchWords: builder.query<
    WordSearchResponse,
    { q: string; limit?: number }
  >({
    query: ({ q, limit = 5 }) => ({
      url: `/word?search=${encodeURIComponent(q)}&page=1&limit=${limit}`,
      method: "GET",
    }),
  }),

  setWordOfDay: builder.mutation<
    { data: { wordOfTheday: string; metadata: { generatedAt: string; source: string } }; message: string },
    { wordId: string; scheduledDate: string; culturalNote: string }
  >({
    query: (body) => ({
      url: "/admin/word-of-the-day",
      method: "POST",
      body,
    }),
    invalidatesTags: ["wordofday"],
  }),

  overrideWordOfDay: builder.mutation<
    { message: string },
    { wordId: string }
  >({
    query: ({ wordId }) => ({
      url: `/admin/word-of-the-day/${wordId}/override`,
      method: "PATCH",
    }),
    invalidatesTags: ["wordofday"],
  }),

  getRecentModeration: builder.query<
    RecentModerationResponse,
    { type: ModerationType; page?: number; limit?: number }
  >({
    query: ({ type, page = 1, limit = 100 }) => ({
      url:
        type === "folktales"
          ? `/folktales?status=pending&page=${page}&limit=${limit}`
          : `/${type}/recent?page=${page}&limit=${limit}`,
      method: "GET",
    }),
    transformResponse: (response, _meta, arg) => {
      if (arg.type !== "folktales") {
        return response as RecentModerationResponse;
      }
      const body = response as {
        data?: { items?: RecentModerationRecord[] };
        message?: string;
      };
      return {
        data: body?.data?.items ?? [],
        message: body?.message,
      };
    },
  }),

  moderateRecentItem: builder.mutation<
    unknown,
    {
      type: ModerationType;
      id: string;
      action: "approve" | "reject";
      reason?: string;
    }
  >({
    query: ({ type, id, action, reason }) => ({
      url: `/${type}/${id}/${action}`,
      method: "PATCH",
      body:
        action === "reject"
          ? type === "word"
            ? { rejectionReason: reason }
            : { reason }
          : {},
    }),
    invalidatesTags: (result, error, arg) =>
      arg.type === "word" ? ["words"] : [],
  }),
});
