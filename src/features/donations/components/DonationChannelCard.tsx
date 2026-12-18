"use client";

import React from "react";
import {
  Bitcoin,
  ExternalLink,
  Landmark,
  Loader,
  Pencil,
  Power,
  PowerOff,
  QrCode,
  Trash2,
} from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { DONATION_PERMISSIONS } from "@/types/permissions";
import type { DonationChannel } from "../model/types";

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-3">
      <span className="shrink-0 text-xs text-gray-500 sm:w-32">{label}</span>
      <span className="min-w-0 flex-1 break-words text-sm text-gray-200">
        {value}
      </span>
    </div>
  );
}

const DonationChannelCard = ({
  channel,
  toggling,
  onEdit,
  onDelete,
  onToggle,
}: {
  channel: DonationChannel;
  toggling: boolean;
  onEdit: (channel: DonationChannel) => void;
  onDelete: (channel: DonationChannel) => void;
  onToggle: (channel: DonationChannel) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(DONATION_PERMISSIONS.edit);
  const canDelete = hasPermission(DONATION_PERMISSIONS.delete);
  const isBank = channel.type === "BANK";
  const typeLabel = isBank
    ? t("donations.types.bank", "Bank")
    : t("donations.types.crypto", "Crypto");

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground/10 text-foreground">
            {isBank ? (
              <Landmark className="h-5 w-5" />
            ) : (
              <Bitcoin className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-base font-semibold text-white">
              {channel.label}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-gray-200">
                {typeLabel}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-gray-200">
                {channel.currency}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] ${
            channel.isActive
              ? "bg-green-500/15 text-green-300"
              : "bg-gray-500/15 text-gray-300"
          }`}
        >
          {channel.isActive
            ? t("common.active", "Active")
            : t("common.inactive", "Inactive")}
        </span>
      </div>

      <div className="flex flex-col gap-2 border-t border-white/5 pt-3">
        {isBank ? (
          <>
            <DetailRow
              label={t("donations.fields.bankName", "Bank name")}
              value={channel.bankName}
            />
            <DetailRow
              label={t("donations.fields.accountName", "Account name")}
              value={channel.accountName}
            />
            <DetailRow
              label={t("donations.fields.accountNumber", "Account number")}
              value={channel.accountNumber}
            />
          </>
        ) : (
          <>
            <DetailRow
              label={t("donations.fields.walletAddress", "Wallet address")}
              value={channel.walletAddress}
            />
            <DetailRow
              label={t("donations.fields.network", "Network")}
              value={channel.network}
            />
          </>
        )}
      </div>

      {channel.qrCodeUrl && (
        <a
          href={channel.qrCodeUrl}
          target="_blank"
          rel="noreferrer"
          className="flex w-fit max-w-full items-center gap-3 rounded-lg border border-white/10 bg-black/20 p-2 transition-colors hover:border-foreground/40"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={channel.qrCodeUrl}
            alt={t("donations.list.qrAlt", "QR code")}
            className="h-14 w-14 shrink-0 rounded bg-white/5 object-contain"
          />
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-gray-300">
            <QrCode className="h-4 w-4 shrink-0" />
            <span className="break-words">
              {t("donations.list.openQr", "Open QR code")}
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </span>
        </a>
      )}

      {(canEdit || canDelete) && (
        <div className="mt-auto flex flex-wrap gap-2 border-t border-white/5 pt-3">
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => onToggle(channel)}
                disabled={toggling}
                className="secondary-btn flex items-center gap-2 !px-3 !py-2 !text-sm disabled:opacity-50"
              >
                {toggling ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : channel.isActive ? (
                  <PowerOff className="h-4 w-4" />
                ) : (
                  <Power className="h-4 w-4" />
                )}
                {channel.isActive
                  ? t("donations.toggle.deactivate", "Deactivate")
                  : t("donations.toggle.activate", "Activate")}
              </button>
              <button
                type="button"
                onClick={() => onEdit(channel)}
                className="secondary-btn flex items-center gap-2 !px-3 !py-2 !text-sm"
                aria-label={`${t("common.edit", "Edit")} ${channel.label}`}
              >
                <Pencil className="h-4 w-4" />
                {t("common.edit", "Edit")}
              </button>
            </>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(channel)}
              className="secondary-btn flex items-center gap-2 !px-3 !py-2 !text-sm text-red-300"
              aria-label={`${t("common.delete", "Delete")} ${channel.label}`}
            >
              <Trash2 className="h-4 w-4" />
              {t("common.delete", "Delete")}
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default DonationChannelCard;
