import { afterEach, describe, expect, it, vi } from "vitest";
import { BASE_URL } from "@/utils/constants";
import {
  createDonationChannel,
  deleteDonationChannel,
  fetchDonationChannels,
  normalizeDonationList,
  toggleDonationChannel,
  updateDonationChannel,
} from "./donations";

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

describe("fetchDonationChannels", () => {
  it("GETs the admin list and normalizes the response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        data: [
          {
            id: "channel-1",
            type: "BANK",
            label: "GTBank",
            currency: "NGN",
            bankName: "GTBank",
            accountName: "Guono",
            accountNumber: "0123456789",
            walletAddress: null,
            network: null,
            qrCodeUrl: null,
            isActive: true,
            displayOrder: 0,
          },
        ],
        message: "Donation accounts fetched successfully",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const channels = await fetchDonationChannels("token-123");

    expect(channels).toHaveLength(1);
    expect(channels[0]).toMatchObject({
      id: "channel-1",
      type: "BANK",
      label: "GTBank",
      isActive: true,
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/donation-accounts/admin/all`);
    expect(init.method).toBe("GET");
  });
});

describe("normalizeDonationList", () => {
  it("drops entries without ids and accepts wrapped lists", () => {
    expect(
      normalizeDonationList({
        items: [
          { id: "ok", type: "CRYPTO", isActive: false },
          { type: "BANK" },
        ],
      }),
    ).toEqual([
      {
        id: "ok",
        type: "CRYPTO",
        label: "",
        currency: "",
        bankName: null,
        accountName: null,
        accountNumber: null,
        walletAddress: null,
        network: null,
        qrCodeUrl: null,
        isActive: false,
        displayOrder: null,
        createdAt: undefined,
        updatedAt: undefined,
        deletedAt: null,
      },
    ]);
    expect(normalizeDonationList(null)).toEqual([]);
  });
});

describe("donation mutations", () => {
  it("POSTs a new channel to the admin endpoint", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "new" } }, 201));
    vi.stubGlobal("fetch", fetchMock);

    await createDonationChannel(
      {
        type: "BANK",
        label: "GTBank",
        currency: "NGN",
        bankName: "GTBank",
        accountName: "Guono",
        accountNumber: "0123456789",
      },
      "token-123",
    );

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/donation-accounts/admin`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({
      type: "BANK",
      label: "GTBank",
    });
  });

  it("PATCHes an existing channel", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "channel-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await updateDonationChannel(
      "channel-1",
      {
        type: "CRYPTO",
        label: "USDT",
        currency: "USDT",
        walletAddress: "0xabc",
        network: "TRC20",
        qrCodeUrl: null,
      },
      "token-123",
    );

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/donation-accounts/admin/channel-1`);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toMatchObject({
      type: "CRYPTO",
      qrCodeUrl: null,
    });
  });

  it("PATCHes the toggle endpoint", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "channel-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await toggleDonationChannel("channel-1", "token-123");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/donation-accounts/admin/channel-1/toggle`);
    expect(init.method).toBe("PATCH");
  });

  it("DELETEs a channel", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(mockResponse({ data: { id: "channel-1" } }));
    vi.stubGlobal("fetch", fetchMock);

    await deleteDonationChannel("channel-1", "token-123");

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE_URL}/donation-accounts/admin/channel-1`);
    expect(init.method).toBe("DELETE");
  });
});
