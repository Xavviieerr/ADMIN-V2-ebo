import { afterEach, describe, expect, it, vi } from "vitest";
import { BASE_URL } from "@/utils/constants";
import {
  addRelatedExpression,
  createExpression,
  fetchExpressionStats,
  fetchExpressionRegions,
  fetchExpressionsList,
  fetchExpressionsPage,
  removeRelatedExpression,
  setExpressionThemes,
  updateExpression,
} from "./expressions";
import { ExpressionsApiError } from "./errors";

function mockResponse(body: unknown, status = 200) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => payload,
  } as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchExpressionStats", () => {
  it("loads statistics from the admin expressions stats endpoint", async () => {
    const stats = {
      byStatus: { pending: 1, draft: 4, approved: 1 },
      liveByKind: { proverb: 1 },
      topThemes: [{ slug: "proverbs", name: "Proverbs", count: 1 }],
      totalViews: 9,
      totalPlays: 0,
      liveWithAudio: 1,
    };
    const fetchMock = vi.fn().mockResolvedValue(mockResponse({ data: stats }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchExpressionStats("token-123")).resolves.toEqual(stats);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/admin/expressions/stats`);
    expect(init.method).toBe("GET");
  });
});

describe("fetchExpressionsList", () => {
  it("builds the list query from page, limit, and filters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: {
          items: [],
          total: 20,
          page: 2,
          limit: 10,
          totalPages: 2,
          hasNext: false,
          hasPrev: true,
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const page = await fetchExpressionsList(
      {
        page: 2,
        limit: 10,
        search: "water",
        kind: "proverb",
        status: "approved",
        language: "urhobo",
        theme: "nature",
        region: "delta",
      },
      "token-123",
    );

    expect(page).toMatchObject({
      total: 20,
      page: 2,
      limit: 10,
      totalPages: 2,
      hasNext: false,
      hasPrev: true,
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      `${BASE_URL}/admin/expressions/list?page=2&limit=10&search=water&kind=proverb&status=approved&language=urhobo&theme=nature&region=delta`,
    );
    expect(init.method).toBe("GET");
  });
});

describe("fetchExpressionsPage", () => {
  it("filters theme and region locally and omits them from list queries", async () => {
    const listResponse = {
      data: {
        items: [
          { id: "expr-1", text: "One", kind: "proverb", status: "approved" },
          { id: "expr-2", text: "Two", kind: "proverb", status: "approved" },
        ],
        total: 2,
        page: 1,
        limit: 100,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockResponse(listResponse))
      .mockResolvedValueOnce(
        mockResponse({
          data: {
            id: "expr-1",
            text: "One",
            kind: "proverb",
            status: "approved",
            region: "Delta",
            themes: [{ id: "theme-a", slug: "family" }],
          },
        }),
      )
      .mockResolvedValueOnce(
        mockResponse({
          data: {
            id: "expr-2",
            text: "Two",
            kind: "proverb",
            status: "approved",
            region: "Delta",
            themes: [{ id: "theme-b", slug: "nature" }],
          },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const page = await fetchExpressionsPage(
      {
        page: 1,
        limit: 10,
        search: "",
        theme: "theme-a",
        region: "delta",
      },
      "token-123",
    );

    expect(page.items.map((item) => item.id)).toEqual(["expr-1"]);
    expect(page.total).toBe(1);
    const [listUrl] = fetchMock.mock.calls[0] as [string];
    expect(listUrl).toBe(
      `${BASE_URL}/admin/expressions/list?page=1&limit=100`,
    );
  });
});

describe("createExpression", () => {
  it("POSTs the create payload to /expressions", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ data: { id: "expr-1", text: "Proverb" } }, 201),
    );
    vi.stubGlobal("fetch", fetchMock);

    const input = {
      text: "Proverb",
      kind: "proverb" as const,
      meaning: "Meaning",
      answer: null,
      variants: [],
      region: "Delta",
      originFolktaleId: null,
      originNote: null,
      themeIds: [],
      translations: [],
      words: [],
      examples: [],
    };
    const created = await createExpression(input, "token-123");

    expect(created).toMatchObject({ id: "expr-1" });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/expressions`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual(input);
  });
});

describe("updateExpression", () => {
  it("PATCHes core fields to /admin/expressions/:id", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "expr-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    const input = {
      text: "Proverb",
      kind: "proverb" as const,
      meaning: "Meaning",
      answer: null,
      variants: [],
      region: "Delta",
      originFolktaleId: null,
      originNote: null,
    };
    await updateExpression("expr-1", input, "token-123");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/admin/expressions/expr-1`);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual(input);
  });
});

describe("setExpressionThemes", () => {
  it("PUTs themeIds to /expressions/:id/themes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "expr-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await setExpressionThemes("expr-1", ["theme-1", "theme-2"], "token-123");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/expressions/expr-1/themes`);
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual({
      themeIds: ["theme-1", "theme-2"],
    });
  });
});

describe("fetchExpressionRegions", () => {
  it("loads region options from /provinces/all", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: [
          { id: "province-1", name: " Agbarho " },
          { id: "province-2", name: "" },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const regions = await fetchExpressionRegions("token-123");
    expect(regions).toEqual([{ id: "province-1", name: " Agbarho " }]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/provinces/all?page=1&limit=100`);
    expect(init.method).toBe("GET");
  });
});

describe("addRelatedExpression", () => {
  it("POSTs relatedExpressionId, relationType, and note", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: {
          id: "relation-1",
          relatedExpressionId: "2651d578-7b67-46b2-a508-affbe34da0d6",
          relationType: "opposite",
          note: "Contrasts with",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const relation = await addRelatedExpression(
      "expr-1",
      {
        relatedExpressionId: "2651d578-7b67-46b2-a508-affbe34da0d6",
        relationType: "opposite",
        note: "Contrasts with",
      },
      "token-123",
    );

    expect(relation).toMatchObject({
      id: "relation-1",
      relationType: "opposite",
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/admin/expressions/expr-1/related`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      relatedExpressionId: "2651d578-7b67-46b2-a508-affbe34da0d6",
      relationType: "opposite",
      note: "Contrasts with",
    });
  });
});

describe("removeRelatedExpression", () => {
  it("deletes using relatedExpressionId when it succeeds", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse(undefined, 204));
    vi.stubGlobal("fetch", fetchMock);

    await removeRelatedExpression(
      "expr-1",
      { id: "relation-1", relatedExpressionId: "related-1" },
      "token-123",
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/admin/expressions/expr-1/related/related-1`);
    expect(init.method).toBe("DELETE");
    expect(new Headers(init.headers).get("Authorization")).toBe(
      "Bearer token-123",
    );
  });

  it("falls back to the relation row id on a 404", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockResponse({ message: "relatedId missing" }, 404))
      .mockResolvedValueOnce(mockResponse(undefined, 204));
    vi.stubGlobal("fetch", fetchMock);

    await removeRelatedExpression(
      "expr-1",
      { id: "relation-1", relatedExpressionId: "related-1" },
      "token-123",
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((fetchMock.mock.calls[0] as [string])[0]).toBe(
      `${BASE_URL}/admin/expressions/expr-1/related/related-1`,
    );
    expect((fetchMock.mock.calls[1] as [string])[0]).toBe(
      `${BASE_URL}/admin/expressions/expr-1/related/relation-1`,
    );
  });

  it("does not retry after a non-404 failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ message: "boom" }, 500));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      removeRelatedExpression(
        "expr-1",
        { id: "relation-1", relatedExpressionId: "related-1" },
        "token-123",
      ),
    ).rejects.toBeInstanceOf(ExpressionsApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry when the row id equals the related expression id", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ message: "missing" }, 404));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      removeRelatedExpression(
        "expr-1",
        { id: "same-id", relatedExpressionId: "same-id" },
        "token-123",
      ),
    ).rejects.toBeInstanceOf(ExpressionsApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
