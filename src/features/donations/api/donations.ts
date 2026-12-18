import type {
  DonationChannel,
  DonationChannelPayload,
  DonationChannelType,
} from "../model/types";
import { apiDelete, apiGet, apiSend, type ApiToken } from "./client";

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function normalizeType(value: unknown): DonationChannelType {
  return value === "CRYPTO" ? "CRYPTO" : "BANK";
}

export function normalizeDonationChannel(raw: unknown): DonationChannel | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== "string" || !record.id) return null;

  return {
    id: record.id,
    type: normalizeType(record.type),
    label: typeof record.label === "string" ? record.label : "",
    currency: typeof record.currency === "string" ? record.currency : "",
    bankName: asNullableString(record.bankName),
    accountName: asNullableString(record.accountName),
    accountNumber: asNullableString(record.accountNumber),
    walletAddress: asNullableString(record.walletAddress),
    network: asNullableString(record.network),
    qrCodeUrl: asNullableString(record.qrCodeUrl),
    isActive: record.isActive === true,
    displayOrder:
      typeof record.displayOrder === "number" ? record.displayOrder : null,
    createdAt:
      typeof record.createdAt === "string" ? record.createdAt : undefined,
    updatedAt:
      typeof record.updatedAt === "string" ? record.updatedAt : undefined,
    deletedAt: asNullableString(record.deletedAt),
  };
}

export function normalizeDonationList(raw: unknown): DonationChannel[] {
  const candidates = Array.isArray(raw)
    ? raw
    : raw &&
        typeof raw === "object" &&
        Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : [];

  return candidates
    .map(normalizeDonationChannel)
    .filter((item): item is DonationChannel => item !== null);
}

export async function fetchDonationChannels(
  token: ApiToken,
): Promise<DonationChannel[]> {
  const raw = await apiGet<unknown>(
    "/donation-accounts/admin/all",
    token,
    "Couldn't load donation channels. Please try again.",
  );
  return normalizeDonationList(raw);
}

export async function createDonationChannel(
  input: DonationChannelPayload,
  token: ApiToken,
): Promise<void> {
  await apiSend<unknown>(
    "/donation-accounts/admin",
    "POST",
    input,
    token,
    "Couldn't save the donation channel. Please try again.",
  );
}

export async function updateDonationChannel(
  id: string,
  input: DonationChannelPayload,
  token: ApiToken,
): Promise<void> {
  await apiSend<unknown>(
    `/donation-accounts/admin/${encodeURIComponent(id)}`,
    "PATCH",
    input,
    token,
    "Couldn't save the donation channel. Please try again.",
  );
}

export async function deleteDonationChannel(
  id: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/donation-accounts/admin/${encodeURIComponent(id)}`,
    token,
    "Couldn't delete the donation channel. Please try again.",
  );
}

export async function toggleDonationChannel(
  id: string,
  token: ApiToken,
): Promise<void> {
  await apiSend<unknown>(
    `/donation-accounts/admin/${encodeURIComponent(id)}/toggle`,
    "PATCH",
    {},
    token,
    "Couldn't update the donation channel. Please try again.",
  );
}
