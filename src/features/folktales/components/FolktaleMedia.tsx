"use client";

import { Loader, Plus, X } from "lucide-react";
import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import MediaPreviewModal from "@/features/shared/components/media-preview-modal";
import { useStagedMediaFile } from "@/features/shared/hooks/useStagedMediaFile";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { uploadFolktaleImage } from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";
import { isFolktaleImageTooLarge } from "../model/validation";

function useFolktaleImagePicker(onUploaded: (url: string) => void) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { staged, stage, clear } = useStagedMediaFile();

  const pick = () => inputRef.current?.click();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(
        t("folktales.validation.invalidImage", "Please select an image file"),
      );
      return;
    }
    if (isFolktaleImageTooLarge(file)) {
      toast.error(
        t("folktales.validation.fileTooLarge", "Images must be 500 KB or smaller"),
      );
      return;
    }

    stage(file);
  };

  const approve = async () => {
    if (!staged) return;
    if (isFolktaleImageTooLarge(staged.file)) {
      toast.error(
        t("folktales.validation.fileTooLarge", "Images must be 500 KB or smaller"),
      );
      clear();
      return;
    }
    setUploading(true);
    try {
      const sizes = await uploadFolktaleImage(
        staged.file,
        tokenStorage.getAccessToken(),
      );
      onUploaded(sizes.original);
      clear();
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.validation.imageUploadFailed", "Failed to upload image"),
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  return { inputRef, uploading, pick, handleChange, staged, clear, approve };
}

/**
 * Upload-on-approve image field used for covers, character portraits and
 * illustrations. The preview is staged locally first so the admin can cancel
 * before anything is sent to storage.
 */
export function FolktaleImageField({
  label,
  hint,
  value,
  onChange,
  aspect = "cover",
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
  aspect?: "cover" | "square";
  disabled?: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { inputRef, uploading, pick, handleChange, staged, clear, approve } =
    useFolktaleImagePicker(onChange);

  const aspectClass = aspect === "square" ? "aspect-square" : "aspect-[4/3]";

  return (
    <div className="flex flex-col gap-2">
      <span>{label}</span>
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (!disabled) pick();
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            pick();
          }
        }}
        className={`${aspectClass} w-full flex items-center justify-center bg-gray-txt-50/10 rounded-md relative overflow-hidden border border-gray-txt-50/40 ${
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "hover:border-gray-txt-50/70 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        }`}
      >
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="w-full h-full object-contain" />
        )}
        {!value && !uploading && <Plus size={aspect === "square" ? 32 : 64} strokeWidth={1.2} />}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Loader size={24} className="animate-spin" />
          </span>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*"
        disabled={disabled}
        onChange={handleChange}
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-xs text-red-300 hover:text-red-200 w-fit flex items-center gap-1"
        >
          <X size={14} /> {t("common.delete", "Delete")}
        </button>
      )}
      <MediaPreviewModal
        open={Boolean(staged)}
        kind="image"
        previewUrl={staged?.url ?? ""}
        fileName={staged?.file.name}
        approving={uploading}
        onApprove={approve}
        onClear={clear}
      />
    </div>
  );
}
