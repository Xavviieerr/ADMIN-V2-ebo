"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CheckCheck, MoreVertical, Pause, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import {
  useApproveContributorMutation,
  useReinstateContributorMutation,
  useRejectContributorMutation,
  useSuspendContributorMutation,
} from "@/slice/requestSlice";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import { ActionModal } from "../../components";
import type { ContributorStatus } from "../../types";

type ContributorAction = "approve" | "reject" | "suspend" | "reinstate";

type ContributorActionsMenuProps = {
  /**
   * Record the approve / reject / suspend routes are called with. On scope
   * cards this is the scope record id, matching the rest of the app.
   */
  contributorId: string;
  status: ContributorStatus;
  /**
   * Contributor id used for `PATCH /contributors/{id}/reinstate`, which only
   * accepts the contributor id. Defaults to `contributorId`.
   */
  reinstateId?: string;
  /** Changes the confirmation copy between a scope record and an application. */
  context?: "contributor" | "scope";
  className?: string;
};

const ITEM_CLASS =
  "text-left px-3 py-2 text-sm rounded-md flex items-center gap-2 justify-start h-auto w-full";
const NEUTRAL_ITEM_CLASS = `${ITEM_CLASS} text-gray-200 hover:bg-gray-700`;
const DANGER_ITEM_CLASS = `${ITEM_CLASS} text-red-300 hover:bg-gray-700`;
const WARNING_ITEM_CLASS = `${ITEM_CLASS} text-yellow-300 hover:bg-gray-700`;
const SUCCESS_ITEM_CLASS = `${ITEM_CLASS} text-green-300 hover:bg-gray-700`;

/**
 * Single kebab menu for every contributor status transition. Rejected records
 * have no action, pending records can be approved or rejected, approved
 * records can be suspended and suspended records can be reinstated.
 */
const ContributorActionsMenu = ({
  contributorId,
  status,
  reinstateId,
  context = "contributor",
  className,
}: ContributorActionsMenuProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<ContributorAction | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);

  const [approveContributor, { isLoading: isApproving }] =
    useApproveContributorMutation();
  const [rejectContributor, { isLoading: isRejecting }] =
    useRejectContributorMutation();
  const [suspendContributor, { isLoading: isSuspending }] =
    useSuspendContributorMutation();
  const [reinstateContributor, { isLoading: isReinstating }] =
    useReinstateContributorMutation();

  if (status === "rejected") return null;

  const isScope = context === "scope";
  const emptyReasonMessage = t("common.pleaseProvideReason", "Please provide a reason");

  const start = (next: ContributorAction) => {
    setOpen(false);
    setReason("");
    setReasonError(null);
    setAction(next);
  };

  const closeModal = (next: boolean) => {
    if (!next) {
      setAction(null);
      setReason("");
      setReasonError(null);
    }
  };

  const requireReason = (): string | null => {
    if (!reason.trim()) {
      setReasonError(emptyReasonMessage);
      return null;
    }
    setReasonError(null);
    return reason.trim();
  };

  const handleApprove = async () => {
    try {
      await approveContributor({ contributorId }).unwrap();
      toast.success(
        t("messages.contributorApprovedToast", "Contributor approved successfully"),
      );
      closeModal(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToApproveContributorToast", "Failed to approve contributor"),
        ),
      );
    }
  };

  const handleReject = async () => {
    const trimmed = requireReason();
    if (!trimmed) return;
    try {
      await rejectContributor({ contributorId, reason: trimmed }).unwrap();
      toast.success(
        t("messages.contributorRejectedToast", "Contributor rejected successfully"),
      );
      closeModal(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToRejectContributorToast", "Failed to reject contributor"),
        ),
      );
    }
  };

  const handleSuspend = async () => {
    const trimmed = requireReason();
    if (!trimmed) return;
    try {
      await suspendContributor({ contributorId, reason: trimmed }).unwrap();
      toast.success(
        t("messages.contributorSuspendedToast", "Contributor suspended successfully"),
      );
      closeModal(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToSuspendContributorToast", "Failed to suspend contributor"),
        ),
      );
    }
  };

  const handleReinstate = async () => {
    try {
      await reinstateContributor({
        contributorId: reinstateId ?? contributorId,
      }).unwrap();
      toast.success(
        t("messages.contributorReinstatedToast", "Contributor reinstated successfully"),
      );
      closeModal(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t(
            "messages.failedToReinstateContributorToast",
            "Failed to reinstate contributor",
          ),
        ),
      );
    }
  };

  const modalCopy: Record<ContributorAction, { title: string; description: string; confirm: string }> = {
    approve: {
      title: isScope
        ? t("common.approveScopeTitle", "Approve this scope?")
        : t("common.approveContributorTitle", "Approve this application?"),
      description: isScope
        ? t(
            "common.approveScopeConfirm",
            "This contributor will gain access for this scope.",
          )
        : t(
            "common.approveContributorConfirm",
            "This user will become an approved contributor.",
          ),
      confirm: t("common.approve", "Approve"),
    },
    reject: {
      title: isScope
        ? t("common.rejectScopeTitle", "Reject this scope?")
        : t("common.rejectContributorTitle", "Reject this application?"),
      description: isScope
        ? t("common.rejectScopeConfirm", "This scope application will be rejected.")
        : t(
            "common.rejectContributorConfirm",
            "This contributor application will be rejected.",
          ),
      confirm: t("common.reject", "Reject"),
    },
    suspend: {
      title: isScope
        ? t("common.suspendScopeTitle", "Suspend this scope?")
        : t("common.suspendContributorTitle", "Suspend this contributor?"),
      description: isScope
        ? t(
            "common.suspendScopeConfirm",
            "This contributor will lose access for this scope.",
          )
        : t(
            "common.suspendContributorConfirm",
            "This contributor will lose access until they are reinstated.",
          ),
      confirm: t("common.suspend", "Suspend"),
    },
    reinstate: {
      title: isScope
        ? t("common.reinstateScopeTitle", "Reinstate this scope?")
        : t("common.reinstateContributorTitle", "Reinstate this contributor?"),
      description: isScope
        ? t(
            "common.reinstateScopeConfirm",
            "This contributor will regain access for this scope.",
          )
        : t(
            "common.reinstateContributorConfirm",
            "This contributor will regain access with their previous scope.",
          ),
      confirm: t("common.reinstate", "Reinstate"),
    },
  };

  const current = action ? modalCopy[action] : null;

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={`h-8 w-8 shrink-0 hover:bg-[#333] ${className ?? ""}`}
            title={t("common.actions", "Actions")}
            aria-label={t("common.actions", "Actions")}
            onClick={(event) => event.stopPropagation()}
          >
            <MoreVertical className="h-4 w-4 text-gray-300" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-44 border border-gray-700 bg-[#1e1e1e] p-1.5"
          align="end"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex flex-col gap-1">
            {status === "pending" && (
              <>
                <Button
                  variant="ghost"
                  className={SUCCESS_ITEM_CLASS}
                  onClick={() => start("approve")}
                >
                  <CheckCheck className="h-4 w-4" />
                  {t("common.approve", "Approve")}
                </Button>
                <Button
                  variant="ghost"
                  className={DANGER_ITEM_CLASS}
                  onClick={() => start("reject")}
                >
                  <X className="h-4 w-4" />
                  {t("common.reject", "Reject")}
                </Button>
              </>
            )}

            {status === "approved" && (
              <Button
                variant="ghost"
                className={WARNING_ITEM_CLASS}
                onClick={() => start("suspend")}
              >
                <Pause className="h-4 w-4" />
                {t("common.suspend", "Suspend")}
              </Button>
            )}

            {status === "suspended" && (
              <Button
                variant="ghost"
                className={NEUTRAL_ITEM_CLASS}
                onClick={() => start("reinstate")}
              >
                <RotateCcw className="h-4 w-4" />
                {t("common.reinstate", "Reinstate")}
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <ActionModal
        open={action !== null}
        onOpenChange={closeModal}
        title={current?.title ?? ""}
        description={current?.description}
        showReason={action === "reject" || action === "suspend"}
        reasonLabel={t("common.reason", "Reason")}
        reasonPlaceholder={
          action === "suspend"
            ? t("common.enterReasonSuspend", "Enter reason for suspending contributor")
            : t("common.enterReasonReject", "Enter reason for rejecting contributor")
        }
        reason={reason}
        reasonError={reasonError}
        onReasonChange={(value) => {
          setReason(value);
          if (reasonError) setReasonError(null);
        }}
        cancelLabel={t("common.cancel", "Cancel")}
        confirmLabel={current?.confirm ?? ""}
        confirmClassName={
          action === "approve"
            ? "bg-green-600 hover:bg-green-700 text-white"
            : action === "reject"
              ? "bg-red-500 hover:bg-red-600 text-white"
              : action === "suspend"
                ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                : "bg-white text-black hover:bg-gray-100"
        }
        pending={
          isApproving || isRejecting || isSuspending || isReinstating
        }
        onConfirm={() => {
          if (action === "approve") void handleApprove();
          else if (action === "reject") void handleReject();
          else if (action === "suspend") void handleSuspend();
          else if (action === "reinstate") void handleReinstate();
        }}
      />
    </>
  );
};

export default ContributorActionsMenu;
