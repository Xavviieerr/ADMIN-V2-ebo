import { AppEndpointBuilder } from "./types";
import { WordRecord } from "@/features/home/types";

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
});
