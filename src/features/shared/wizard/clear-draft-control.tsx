"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import ModalLayout from "../modal-layout";
import type { WizardClearDraftConfig } from "./types";

export default function ClearDraftControl({
  config,
  disabled = false,
}: {
  config: WizardClearDraftConfig;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);

  const handleConfirm = () => {
    setConfirming(false);
    config.onConfirm();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={disabled}
        className="secondary-btn flex items-center gap-2 !py-2 !text-sm max-md:w-full max-md:justify-center disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
        {config.triggerLabel}
      </button>

      {confirming && (
        <ModalLayout size="2xl">
          <div className="flex w-full flex-col items-center gap-6">
            <h2 className="text-xl font-medium md:text-2xl">
              {config.title}
            </h2>
            <p className="text-center text-sm font-medium md:text-base">
              {config.body}
            </p>
            <div className="flex w-full items-center gap-4 font-medium max-sm:flex-col">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="secondary-btn w-full"
              >
                {config.cancelLabel}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="primary-btn w-full bg-base-red text-white hover:bg-base-red/90"
              >
                {config.confirmLabel}
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </>
  );
}
