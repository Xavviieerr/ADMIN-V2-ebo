import { describe, expect, it, vi, afterEach } from "vitest";
import { BASE_URL } from "@/utils/constants";
import { fetchProvinces, PROVINCES_PATH } from "./fetch-provinces";

describe("fetchProvinces", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the shared provinces endpoint and preserves names", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            { id: "province-1", name: " Agbarho " },
            { name: "Delta" },
            { id: "province-3", name: "" },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const regions = await fetchProvinces("token-123");

    expect(regions).toEqual([
      { id: "province-1", name: " Agbarho " },
      { id: "Delta", name: "Delta" },
    ]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}${PROVINCES_PATH}`);
    expect(init.method).toBe("GET");
  });

  it("accepts an items wrapper", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ items: [{ id: "province-1", name: "Ughelli" }] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(fetchProvinces("token-123")).resolves.toEqual([
      { id: "province-1", name: "Ughelli" },
    ]);
  });

  it("throws when the token is missing", async () => {
    await expect(fetchProvinces(null)).rejects.toThrow(
      /Missing access token/,
    );
  });

  it("throws a friendly error when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await expect(fetchProvinces("token-123")).rejects.toThrow(
      "Failed to load regions",
    );
  });
});
