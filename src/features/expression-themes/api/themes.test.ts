import { afterEach, describe, expect, it, vi } from "vitest";
import { BASE_URL } from "@/utils/constants";
import { uploadThemeIcon } from "./themes";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("uploadThemeIcon", () => {
  it("POSTs the image to the expressions upload endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: { original: "theme.webp" } }),
    } as Response);
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(["image"], "theme.png", { type: "image/png" });

    await expect(uploadThemeIcon(file, "token-123")).resolves.toBe(
      "theme.webp",
    );

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/expressions/image/upload`);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ Authorization: "Bearer token-123" });
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("imageFile")).toBe(file);
  });
});
