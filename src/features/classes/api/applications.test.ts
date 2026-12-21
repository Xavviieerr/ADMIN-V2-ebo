import { afterEach, describe, expect, it, vi } from "vitest";
import { BASE_URL } from "@/utils/constants";
import {
  fetchAllClassApplicationsForSearch,
  fetchClassApplications,
  updateClassApplicationStatus,
} from "./applications";
import { ClassesApiError } from "./errors";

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

describe("fetchClassApplications", () => {
  it("always sends page and limit and includes the status when set", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: {
          items: [],
          total: 12,
          totalPages: 2,
          hasNext: false,
          hasPrev: true,
          page: 2,
          limit: 10,
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const page = await fetchClassApplications(
      { page: 2, limit: 10, status: "applied" },
      "token-123",
    );

    expect(page).toMatchObject({
      items: [],
      total: 12,
      totalPages: 2,
      page: 2,
      limit: 10,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      `${BASE_URL}/classes/applications?page=2&limit=10&status=applied`,
    );
    expect(init.method).toBe("GET");
    expect(new Headers(init.headers).get("Authorization")).toBe(
      "Bearer token-123",
    );
  });

  it("omits the status param when no status is selected", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: {
          items: [],
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
          page: 1,
          limit: 10,
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await fetchClassApplications({ page: 1, limit: 10 }, "token-123");

    const [url] = fetchMock.mock.calls[0] as [string];
    expect(url).toBe(
      `${BASE_URL}/classes/applications?page=1&limit=10`,
    );
    expect(url).not.toContain("status=");
  });

  it("throws a friendly error on 500 without leaking server details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(mockResponse({ message: "boom" }, 500)),
    );

    await expect(
      fetchClassApplications({ page: 1, limit: 10 }, "token-123"),
    ).rejects.toMatchObject({
      name: "ClassesApiError",
      status: 500,
      message: "Failed to load class applications",
    });
  });

  it("rejects when the access token is missing", async () => {
    await expect(
      fetchClassApplications({ page: 1, limit: 10 }, null),
    ).rejects.toThrow(/Missing access token/);
  });
});

describe("fetchAllClassApplicationsForSearch", () => {
  it("walks all pages with the search batch limit", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        mockResponse({
          data: {
            items: [{ id: "one" }],
            total: 101,
            totalPages: 2,
            hasNext: true,
            hasPrev: false,
            page: 1,
            limit: 100,
          },
        }),
      )
      .mockResolvedValueOnce(
        mockResponse({
          data: {
            items: [{ id: "two" }],
            total: 101,
            totalPages: 2,
            hasNext: false,
            hasPrev: true,
            page: 2,
            limit: 100,
          },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const items = await fetchAllClassApplicationsForSearch(
      { status: "applied" },
      "token-123",
    );

    expect(items.map((item) => item.id)).toEqual(["one", "two"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((fetchMock.mock.calls[0] as [string])[0]).toBe(
      `${BASE_URL}/classes/applications?page=1&limit=100&status=applied`,
    );
    expect((fetchMock.mock.calls[1] as [string])[0]).toBe(
      `${BASE_URL}/classes/applications?page=2&limit=100&status=applied`,
    );
  });
});

describe("updateClassApplicationStatus", () => {
  it("PATCHes status, assignedCoach, and internalNotes together", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: {
          id: "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
          status: "contacted",
          assignedCoach: "Efe",
          internalNotes: "Call Tuesday",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const updated = await updateClassApplicationStatus(
      "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
      {
        status: "contacted",
        assignedCoach: "Efe",
        internalNotes: "Call Tuesday",
      },
      "token-123",
    );

    expect(updated).toMatchObject({
      status: "contacted",
      assignedCoach: "Efe",
      internalNotes: "Call Tuesday",
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      `${BASE_URL}/classes/applications/a1de2db7-5df0-4f11-a6e1-570eddec1cfe/status`,
    );
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual({
      status: "contacted",
      assignedCoach: "Efe",
      internalNotes: "Call Tuesday",
    });
  });

  it("surfaces API errors as ClassesApiError", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          mockResponse({ message: "Invalid status" }, 400),
        ),
    );

    await expect(
      updateClassApplicationStatus(
        "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
        {
          status: "applied",
          assignedCoach: "",
          internalNotes: "",
        },
        "token-123",
      ),
    ).rejects.toBeInstanceOf(ClassesApiError);
  });
});
