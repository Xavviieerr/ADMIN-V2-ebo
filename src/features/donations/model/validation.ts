import type {
  DonationChannel,
  DonationChannelPayload,
  DonationFormErrors,
  DonationFormValues,
  DonationValidationError,
} from "./types";

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateDonationForm(
  values: DonationFormValues,
): DonationFormErrors {
  const errors: DonationFormErrors = {};

  if (!values.label.trim()) errors.label = "labelRequired";
  if (!values.currency.trim()) errors.currency = "currencyRequired";

  if (values.type === "BANK") {
    if (!values.bankName.trim()) errors.bankName = "bankNameRequired";
    if (!values.accountName.trim()) errors.accountName = "accountNameRequired";
    if (!values.accountNumber.trim()) {
      errors.accountNumber = "accountNumberRequired";
    }
  } else {
    if (!values.walletAddress.trim()) {
      errors.walletAddress = "walletAddressRequired";
    }
    if (!values.network.trim()) errors.network = "networkRequired";
  }

  const qrCodeUrl = values.qrCodeUrl.trim();
  if (
    values.type === "CRYPTO" &&
    qrCodeUrl &&
    !isValidHttpUrl(qrCodeUrl)
  ) {
    errors.qrCodeUrl = "qrCodeUrlInvalid";
  }

  return errors;
}

export function buildDonationPayload(
  values: DonationFormValues,
): DonationChannelPayload {
  const payload: DonationChannelPayload = {
    type: values.type,
    label: values.label.trim(),
    currency: values.currency.trim(),
  };

  if (values.type === "BANK") {
    payload.bankName = values.bankName.trim();
    payload.accountName = values.accountName.trim();
    payload.accountNumber = values.accountNumber.trim();
  } else {
    payload.walletAddress = values.walletAddress.trim();
    payload.network = values.network.trim();
  }

  const qrCodeUrl = values.qrCodeUrl.trim();
  if (values.type === "CRYPTO" && qrCodeUrl) {
    payload.qrCodeUrl = qrCodeUrl;
  }

  return payload;
}

export function formValuesFromChannel(
  channel: Pick<
    DonationChannel,
    | "type"
    | "label"
    | "currency"
    | "bankName"
    | "accountName"
    | "accountNumber"
    | "walletAddress"
    | "network"
    | "qrCodeUrl"
  >,
): DonationFormValues {
  return {
    type: channel.type,
    label: channel.label,
    currency: channel.currency,
    bankName: channel.bankName ?? "",
    accountName: channel.accountName ?? "",
    accountNumber: channel.accountNumber ?? "",
    walletAddress: channel.walletAddress ?? "",
    network: channel.network ?? "",
    qrCodeUrl: channel.qrCodeUrl ?? "",
  };
}

export const DONATION_VALIDATION_MESSAGES: Record<
  DonationValidationError,
  { key: string; fallback: string }
> = {
  labelRequired: {
    key: "donations.validation.labelRequired",
    fallback: "Enter a channel label.",
  },
  currencyRequired: {
    key: "donations.validation.currencyRequired",
    fallback: "Enter a currency.",
  },
  bankNameRequired: {
    key: "donations.validation.bankNameRequired",
    fallback: "Enter the bank name.",
  },
  accountNameRequired: {
    key: "donations.validation.accountNameRequired",
    fallback: "Enter the account name.",
  },
  accountNumberRequired: {
    key: "donations.validation.accountNumberRequired",
    fallback: "Enter the account number.",
  },
  walletAddressRequired: {
    key: "donations.validation.walletAddressRequired",
    fallback: "Enter the wallet address.",
  },
  networkRequired: {
    key: "donations.validation.networkRequired",
    fallback: "Enter the network.",
  },
  qrCodeUrlInvalid: {
    key: "donations.validation.qrCodeUrlInvalid",
    fallback: "Enter a valid QR code URL.",
  },
};
