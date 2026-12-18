"use client";

import React, { useEffect, useId, useState } from "react";
import { Loader, X } from "lucide-react";
import { toast } from "sonner";
import ModalLayout from "@/features/shared/modal-layout";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  createDonationChannel,
  updateDonationChannel,
} from "../api/donations";
import { getDonationsErrorMessage } from "../api/errors";
import type {
  DonationChannel,
  DonationChannelType,
  DonationFormErrors,
  DonationFormField,
  DonationFormValues,
  DonationValidationError,
} from "../model/types";
import {
  buildDonationPayload,
  DONATION_VALIDATION_MESSAGES,
  formValuesFromChannel,
  validateDonationForm,
} from "../model/validation";

const emptyValues: DonationFormValues = {
  type: "BANK",
  label: "",
  currency: "",
  bankName: "",
  accountName: "",
  accountNumber: "",
  walletAddress: "",
  network: "",
  qrCodeUrl: "",
};

const DonationFormDialog = ({
  show,
  mode,
  channel,
  onClose,
  onSaved,
}: {
  show: boolean;
  mode: "create" | "edit";
  channel?: DonationChannel | null;
  onClose: () => void;
  onSaved: (mode: "create" | "edit") => Promise<void>;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const fieldId = useId();
  const [values, setValues] = useState<DonationFormValues>(emptyValues);
  const [errors, setErrors] = useState<DonationFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!show) return;
    if (mode === "edit" && channel) {
      setValues(formValuesFromChannel(channel));
    } else {
      setValues(emptyValues);
    }
    setErrors({});
    setSubmitError(null);
  }, [show, mode, channel]);

  const update = <K extends DonationFormField>(
    key: K,
    value: DonationFormValues[K],
  ) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setSubmitError(null);
  };

  const errorText = (error?: DonationValidationError) => {
    if (!error) return null;
    const entry = DONATION_VALIDATION_MESSAGES[error];
    return t(entry.key, entry.fallback);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateDonationForm(values);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    const payload = buildDonationPayload(values);
    if (
      mode === "edit" &&
      values.type === "CRYPTO" &&
      !values.qrCodeUrl.trim()
    ) {
      payload.qrCodeUrl = null;
    }

    setSaving(true);
    setSubmitError(null);
    const token = tokenStorage.getAccessToken();

    try {
      if (mode === "edit" && channel) {
        await updateDonationChannel(channel.id, payload, token);
      } else {
        await createDonationChannel(payload, token);
      }
      await onSaved(mode);
    } catch (error) {
      const message = getDonationsErrorMessage(
        error,
        t(
          "donations.form.saveFailed",
          "Couldn't save the donation channel. Please try again.",
        ),
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  const isBank = values.type === "BANK";
  const typeLocked = mode === "edit";

  return (
    <ModalLayout size="3xl" onClose={saving ? undefined : onClose}>
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="break-words text-xl font-semibold md:text-2xl">
            {mode === "edit"
              ? t("donations.form.editTitle", "Edit donation channel")
              : t("donations.add", "Add donation channel")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="shrink-0 text-gray-400 transition-colors hover:text-white disabled:opacity-50"
            aria-label={t("common.close", "Close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${fieldId}-type`} className="text-sm font-medium">
              {t("common.type", "Type")}
            </label>
            <select
              id={`${fieldId}-type`}
              className="input disabled:cursor-not-allowed disabled:opacity-60"
              value={values.type}
              disabled={saving || typeLocked}
              onChange={(event) =>
                update("type", event.target.value as DonationChannelType)
              }
            >
              <option value="BANK">
                {t("donations.types.bank", "Bank")}
              </option>
              <option value="CRYPTO">
                {t("donations.types.crypto", "Crypto")}
              </option>
            </select>
            {typeLocked && (
              <p className="text-xs text-gray-400">
                {t(
                  "donations.form.typeLocked",
                  "Channel type can't be changed after creation.",
                )}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${fieldId}-label`} className="text-sm font-medium">
              {t("donations.fields.label", "Channel label")}
            </label>
            <input
              id={`${fieldId}-label`}
              type="text"
              className="input"
              value={values.label}
              onChange={(event) => update("label", event.target.value)}
              placeholder={
                isBank
                  ? t(
                      "donations.fields.labelPlaceholderBank",
                      "e.g. GTBank - Naira",
                    )
                  : t(
                      "donations.fields.labelPlaceholderCrypto",
                      "e.g. USDT - TRC20",
                    )
              }
              disabled={saving}
              aria-invalid={Boolean(errors.label)}
            />
            {errors.label && (
              <p role="alert" className="text-xs text-red-400">
                {errorText(errors.label)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={`${fieldId}-currency`} className="text-sm font-medium">
            {t("donations.fields.currency", "Currency")}
          </label>
          <input
            id={`${fieldId}-currency`}
            type="text"
            className="input sm:max-w-xs"
            value={values.currency}
            onChange={(event) => update("currency", event.target.value)}
            placeholder={isBank ? "NGN" : "USDT"}
            disabled={saving}
            aria-invalid={Boolean(errors.currency)}
          />
          {errors.currency && (
            <p role="alert" className="text-xs text-red-400">
              {errorText(errors.currency)}
            </p>
          )}
        </div>

        {isBank ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label
                htmlFor={`${fieldId}-bank-name`}
                className="text-sm font-medium"
              >
                {t("donations.fields.bankName", "Bank name")}
              </label>
              <input
                id={`${fieldId}-bank-name`}
                type="text"
                className="input"
                value={values.bankName}
                onChange={(event) => update("bankName", event.target.value)}
                disabled={saving}
                aria-invalid={Boolean(errors.bankName)}
              />
              {errors.bankName && (
                <p role="alert" className="text-xs text-red-400">
                  {errorText(errors.bankName)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor={`${fieldId}-account-name`}
                className="text-sm font-medium"
              >
                {t("donations.fields.accountName", "Account name")}
              </label>
              <input
                id={`${fieldId}-account-name`}
                type="text"
                className="input"
                value={values.accountName}
                onChange={(event) => update("accountName", event.target.value)}
                disabled={saving}
                aria-invalid={Boolean(errors.accountName)}
              />
              {errors.accountName && (
                <p role="alert" className="text-xs text-red-400">
                  {errorText(errors.accountName)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor={`${fieldId}-account-number`}
                className="text-sm font-medium"
              >
                {t("donations.fields.accountNumber", "Account number")}
              </label>
              <input
                id={`${fieldId}-account-number`}
                type="text"
                className="input"
                value={values.accountNumber}
                onChange={(event) =>
                  update("accountNumber", event.target.value)
                }
                disabled={saving}
                aria-invalid={Boolean(errors.accountNumber)}
              />
              {errors.accountNumber && (
                <p role="alert" className="text-xs text-red-400">
                  {errorText(errors.accountNumber)}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label
                htmlFor={`${fieldId}-wallet-address`}
                className="text-sm font-medium"
              >
                {t("donations.fields.walletAddress", "Wallet address")}
              </label>
              <input
                id={`${fieldId}-wallet-address`}
                type="text"
                className="input"
                value={values.walletAddress}
                onChange={(event) =>
                  update("walletAddress", event.target.value)
                }
                disabled={saving}
                aria-invalid={Boolean(errors.walletAddress)}
              />
              {errors.walletAddress && (
                <p role="alert" className="text-xs text-red-400">
                  {errorText(errors.walletAddress)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor={`${fieldId}-network`}
                className="text-sm font-medium"
              >
                {t("donations.fields.network", "Network")}
              </label>
              <input
                id={`${fieldId}-network`}
                type="text"
                className="input"
                value={values.network}
                onChange={(event) => update("network", event.target.value)}
                placeholder="TRC20"
                disabled={saving}
                aria-invalid={Boolean(errors.network)}
              />
              {errors.network && (
                <p role="alert" className="text-xs text-red-400">
                  {errorText(errors.network)}
                </p>
              )}
            </div>
          </div>
        )}

        {!isBank && (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${fieldId}-qr`} className="text-sm font-medium">
              {t("donations.fields.qrCodeUrl", "QR code URL (optional)")}
            </label>
            <input
              id={`${fieldId}-qr`}
              type="url"
              className="input"
              value={values.qrCodeUrl}
              onChange={(event) => update("qrCodeUrl", event.target.value)}
              placeholder="https://example.com/qr.png"
              disabled={saving}
              aria-invalid={Boolean(errors.qrCodeUrl)}
            />
            {errors.qrCodeUrl && (
              <p role="alert" className="text-xs text-red-400">
                {errorText(errors.qrCodeUrl)}
              </p>
            )}
          </div>
        )}

        {submitError && (
          <p
            role="alert"
            className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300 break-words"
          >
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="secondary-btn disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="primary-btn flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader className="h-4 w-4 animate-spin" />}
            {saving
              ? t("common.saving", "Saving...")
              : t("common.save", "Save")}
          </button>
        </div>
      </form>
    </ModalLayout>
  );
};

export default DonationFormDialog;
