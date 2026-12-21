import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUploadFolktaleImage } from "./client";
import { FolktalesApiError } from "./errors";
import { FOLKTALE_IMAGE_MAX_BYTES } from "../model/validation";

const SIZES = {
  thumbnail: "https://cdn.example/thumb.png",
  small: "https://cdn.example/small.png",
  medium: "https://cdn.example/medium.png",
  large: "https://cdn.example/large.png",
  original: "https://cdn.example/original.png",
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiUploadFolktaleImage size guard", () => {
  it("rejects files larger than 500KB before making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(
      [new Uint8Array(FOLKTALE_IMAGE_MAX_BYTES + 1)],
      "too-large.png",
      { type: "image/png" },
    );

    await expect(apiUploadFolktaleImage(file, "token-123")).rejects.toMatchObject({
      status: 400,
      message: "Image must be 500 KB or smaller",
    });
    await expect(apiUploadFolktaleImage(file, "token-123")).rejects.toBeInstanceOf(
      FolktalesApiError,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a file at exactly 500KB", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(SIZES), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(
      [new Uint8Array(FOLKTALE_IMAGE_MAX_BYTES)],
      "exact.png",
      { type: "image/png" },
    );

    await expect(apiUploadFolktaleImage(file, "token-123")).resolves.toEqual(
      SIZES,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
