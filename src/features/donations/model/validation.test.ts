import { describe, expect, it } from "vitest";
import type { DonationFormValues } from "./types";
import {
  buildDonationPayload,
  formValuesFromChannel,
  validateDonationForm,
} from "./validation";

const baseValues: DonationFormValues = {
  type: "BANK",
  label: "GTBank - Naira",
  currency: "NGN",
  bankName: "GTBank",
  accountName: "Guono",
  accountNumber: "0123456789",
  walletAddress: "",
  network: "",
  qrCodeUrl: "",
};

describe("validateDonationForm", () => {
  it("accepts a complete bank channel", () => {
    expect(validateDonationForm(baseValues)).toEqual({});
  });

  it("requires the bank fields for bank channels", () => {
    expect(
      validateDonationForm({
        ...baseValues,
        label: " ",
        currency: "",
        bankName: "",
        accountName: "",
        accountNumber: "",
      }),
    ).toEqual({
      label: "labelRequired",
      currency: "currencyRequired",
      bankName: "bankNameRequired",
      accountName: "accountNameRequired",
      accountNumber: "accountNumberRequired",
    });
  });

  it("requires wallet and network for crypto channels", () => {
    expect(
      validateDonationForm({
        ...baseValues,
        type: "CRYPTO",
        walletAddress: "",
        network: " ",
      }),
    ).toEqual({
      walletAddress: "walletAddressRequired",
      network: "networkRequired",
    });
  });

  it("validates QR URLs only for crypto channels", () => {
    expect(validateDonationForm({ ...baseValues, qrCodeUrl: "" })).toEqual({});
    expect(
      validateDonationForm({
        ...baseValues,
        type: "CRYPTO",
        walletAddress: "0xabc",
        network: "TRC20",
        qrCodeUrl: "https://example.com/qr.png",
      }),
    ).toEqual({});
    expect(
      validateDonationForm({
        ...baseValues,
        type: "CRYPTO",
        walletAddress: "0xabc",
        network: "TRC20",
        qrCodeUrl: "not-a-url",
      }),
    ).toEqual({ qrCodeUrl: "qrCodeUrlInvalid" });
    expect(
      validateDonationForm({ ...baseValues, qrCodeUrl: "javascript:alert(1)" }),
    ).toEqual({});
  });
});

describe("buildDonationPayload", () => {
  it("sends only the fields for the selected channel type", () => {
    expect(
      buildDonationPayload({
        ...baseValues,
        walletAddress: "should-not-send",
        network: "TRC20",
        qrCodeUrl: " https://example.com/qr.png ",
      }),
    ).toEqual({
      type: "BANK",
      label: "GTBank - Naira",
      currency: "NGN",
      bankName: "GTBank",
      accountName: "Guono",
      accountNumber: "0123456789",
    });

    expect(
      buildDonationPayload({
        ...baseValues,
        type: "CRYPTO",
        walletAddress: " 0xabc ",
        network: " TRC20 ",
        qrCodeUrl: " https://example.com/qr.png ",
      }),
    ).toEqual({
      type: "CRYPTO",
      label: "GTBank - Naira",
      currency: "NGN",
      walletAddress: "0xabc",
      network: "TRC20",
      qrCodeUrl: "https://example.com/qr.png",
    });
  });
});

describe("formValuesFromChannel", () => {
  it("maps nullable channel fields to empty strings", () => {
    expect(
      formValuesFromChannel({
        type: "CRYPTO",
        label: "USDT",
        currency: "USDT",
        bankName: null,
        accountName: null,
        accountNumber: null,
        walletAddress: "0xabc",
        network: "TRC20",
        qrCodeUrl: null,
      }),
    ).toMatchObject({
      type: "CRYPTO",
      bankName: "",
      walletAddress: "0xabc",
      qrCodeUrl: "",
    });
  });
});
