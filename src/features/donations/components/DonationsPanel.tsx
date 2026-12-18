"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Loader, Plus } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { NoAccessState } from "@/features/shared";
import { DONATION_PERMISSIONS } from "@/types/permissions";
import {
  fetchDonationChannels,
  toggleDonationChannel,
} from "../api/donations";
import { getDonationsErrorMessage } from "../api/errors";
import type { DonationChannel } from "../model/types";
import DonationChannelCard from "./DonationChannelCard";
import DonationDeleteDialog from "./DonationDeleteDialog";
import DonationFormDialog from "./DonationFormDialog";

const DonationsPanel = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, isLoading: permissionsLoading } = usePermissions();
  const canView = hasPermission(DONATION_PERMISSIONS.view);
  const canCreate = hasPermission(DONATION_PERMISSIONS.create);
  const [items, setItems] = useState<DonationChannel[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<{
    mode: "create" | "edit";
    channel?: DonationChannel | null;
  } | null>(null);
  const [deletingChannel, setDeletingChannel] =
    useState<DonationChannel | null>(null);

  useEffect(() => {
    if (!canView) {
      setLoading(false);
      return;
    }
    let active = true;
    async function loadInitial() {
      try {
        const fresh = await fetchDonationChannels(
          tokenStorage.getAccessToken(),
        );
        if (active) {
          setItems(fresh);
          setLoadError(null);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            getDonationsErrorMessage(
              error,
              "Couldn't load donation channels. Please try again.",
            ),
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, [canView]);

  const handleRetry = async () => {
    setLoading(true);
    setLoadError(null);
    setItems(null);
    try {
      const fresh = await fetchDonationChannels(tokenStorage.getAccessToken());
      setItems(fresh);
    } catch (error) {
      setLoadError(
        getDonationsErrorMessage(
          error,
          "Couldn't load donation channels. Please try again.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshChannels = async () => {
    const fresh = await fetchDonationChannels(tokenStorage.getAccessToken());
    setItems(fresh);
  };

  const handleSaved = async (mode: "create" | "edit") => {
    await refreshChannels();
    setFormState(null);
    toast.success(
      mode === "create"
        ? t("donations.form.createSuccess", "Donation channel created.")
        : t("donations.form.updateSuccess", "Donation channel updated."),
    );
  };

  const handleDeleted = async () => {
    await refreshChannels();
    setDeletingChannel(null);
    toast.success(
      t("donations.delete.success", "Donation channel deleted."),
    );
  };

  const handleToggle = async (channel: DonationChannel) => {
    if (togglingId) return;
    const expected = !channel.isActive;
    setTogglingId(channel.id);
    try {
      await toggleDonationChannel(
        channel.id,
        tokenStorage.getAccessToken(),
      );
      const fresh = await fetchDonationChannels(tokenStorage.getAccessToken());
      setItems(fresh);
      const updated = fresh.find((item) => item.id === channel.id);
      if (updated && updated.isActive === expected) {
        toast.success(
          expected
            ? t(
                "donations.toggle.activated",
                "Donation channel activated.",
              )
            : t(
                "donations.toggle.deactivated",
                "Donation channel deactivated.",
              ),
        );
      } else {
        toast.error(
          t(
            "donations.toggle.failed",
            "Couldn't update the donation channel. Please try again.",
          ),
        );
      }
    } catch {
      toast.error(
        t(
          "donations.toggle.failed",
          "Couldn't update the donation channel. Please try again.",
        ),
      );
    } finally {
      setTogglingId(null);
    }
  };

  if (permissionsLoading) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center gap-3 rounded-xl bg-white/[0.03] p-10 text-center text-sm text-gray-300"
      >
        <Loader className="h-6 w-6 animate-spin text-foreground" />
        <span>{t("common.loading", "Loading...")}</span>
      </div>
    );
  }

  if (!canView) {
    return <NoAccessState />;
  }

  const showLoading = loading && items === null;
  const loadFailedTitle = t(
    "donations.list.loadFailed",
    "Couldn't load donation channels. Please try again.",
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            {t("donations.title", "Donation channels")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            {t(
              "donations.description",
              "Create, update, and manage the donation channels shown to supporters.",
            )}
          </p>
        </div>

        {!showLoading && !loadError && canCreate && (
          <button
            type="button"
            onClick={() => setFormState({ mode: "create", channel: null })}
            className="primary-btn flex shrink-0 items-center justify-center gap-2 whitespace-nowrap !py-2.5 !text-sm"
          >
            <Plus className="h-4 w-4" />
            {t("donations.add", "Add donation channel")}
          </button>
        )}
      </div>

      {showLoading ? (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl bg-white/[0.03] p-10 text-center text-sm text-gray-300"
        >
          <Loader className="h-6 w-6 animate-spin text-foreground" />
          <span>{t("common.loading", "Loading...")}</span>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-xl bg-white/[0.03] p-8 text-center"
        >
          <AlertCircle className="h-8 w-8 text-red-300" />
          <p className="font-medium">{loadFailedTitle}</p>
          {loadError && loadError !== loadFailedTitle && (
            <p className="max-w-full break-words text-sm text-gray-300">
              {loadError}
            </p>
          )}
          <button
            type="button"
            onClick={handleRetry}
            disabled={loading}
            className="secondary-btn disabled:opacity-50"
          >
            {t("common.retry", "Retry")}
          </button>
        </div>
      ) : items && items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-white/[0.03] p-10 text-center">
          <p className="font-medium">
            {t("donations.list.emptyTitle", "No donation channels yet")}
          </p>
          <p className="text-sm text-gray-400">
            {t(
              "donations.list.emptyBody",
              "Add a donation channel to start receiving donations.",
            )}
          </p>
          {canCreate && (
            <button
              type="button"
              onClick={() => setFormState({ mode: "create", channel: null })}
              className="primary-btn mt-1 flex items-center justify-center gap-2 !py-2.5 !text-sm"
            >
              <Plus className="h-4 w-4" />
              {t("donations.add", "Add donation channel")}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {(items ?? []).map((channel) => (
            <DonationChannelCard
              key={channel.id}
              channel={channel}
              toggling={togglingId === channel.id}
              onEdit={(item) =>
                setFormState({ mode: "edit", channel: item })
              }
              onDelete={setDeletingChannel}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      <DonationFormDialog
        show={formState !== null}
        mode={formState?.mode ?? "create"}
        channel={formState?.channel}
        onClose={() => setFormState(null)}
        onSaved={handleSaved}
      />

      <DonationDeleteDialog
        channel={deletingChannel}
        onClose={() => setDeletingChannel(null)}
        onDeleted={handleDeleted}
      />
    </div>
  );
};

export default DonationsPanel;
