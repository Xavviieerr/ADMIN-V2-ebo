export type DonationChannelType = "BANK" | "CRYPTO";

export type DonationChannel = {
  id: string;
  type: DonationChannelType;
  label: string;
  currency: string;
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  walletAddress: string | null;
  network: string | null;
  qrCodeUrl: string | null;
  isActive: boolean;
  displayOrder: number | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
};

export type DonationChannelPayload = {
  type: DonationChannelType;
  label: string;
  currency: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  walletAddress?: string;
  network?: string;
  qrCodeUrl?: string | null;
};

export type DonationFormValues = {
  type: DonationChannelType;
  label: string;
  currency: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  walletAddress: string;
  network: string;
  qrCodeUrl: string;
};

export type DonationFormField = keyof DonationFormValues;

export type DonationValidationError =
  | "labelRequired"
  | "currencyRequired"
  | "bankNameRequired"
  | "accountNameRequired"
  | "accountNumberRequired"
  | "walletAddressRequired"
  | "networkRequired"
  | "qrCodeUrlInvalid";

export type DonationFormErrors = Partial<
  Record<DonationFormField, DonationValidationError>
>;
