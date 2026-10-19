"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader, Plus, X } from "lucide-react";
import Image from "next/image";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import MediaPreviewModal from "@/features/shared/components/media-preview-modal";
import { useStagedMediaFile } from "@/features/shared/hooks/useStagedMediaFile";
import { uploadPlaceImage } from "../api/places";
import { getPlaceErrorMessage } from "../api/errors";

const MAX_FILE_SIZE = 3 * 1024 * 1024;

// Staged upload: picking a file only stages it for preview. Nothing is
// uploaded until the user explicitly approves in the preview modal — the
// same flow the dictionary uses. Cancellation discards the staged file.
const ImageField = ({
  label,
  value,
  onChange,
  multiple = false,
}: {
  label: string;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  const [approving, setApproving] = useState(false);
  const { staged, stage, clear } = useStagedMediaFile();

  const urls = multiple ? (value as string[]) : value ? [value as string] : [];

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("places.validation.imageInvalid", "Invalid Image Format"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error(
        t("common.imageTooLarge", "Size Limit Reached! You cannot attach an image larger than 3mb."),
      );
      return;
    }
    stage(file);
  };

  const approve = async () => {
    if (!staged) return;
    setApproving(true);
    try {
      const sizes = await uploadPlaceImage(staged.file, tokenStorage.getAccessToken(), {
        preferredFormat: "webp",
        quality: 80,
      });
      onChange(multiple ? [...(value as string[]), sizes.original] : sizes.original);
      clear();
      if (inputRef.current) inputRef.current.value = "";
    } catch (error) {
      toast.error(getPlaceErrorMessage(error, t("places.form.addFailed", "Failed to Create Place")));
    } finally {
      setApproving(false);
    }
  };

  const remove = (url: string) => {
    if (multiple) onChange((value as string[]).filter((u) => u !== url));
    else onChange("");
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <span className="text-sm">{label}</span>
      {urls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {urls.map((url) => (
            <div key={url} className="relative w-20 h-20 rounded-md overflow-hidden bg-secondary-bg shrink-0">
              <Image src={url} alt={label} fill unoptimized className="object-cover" />
              <button
                type="button"
                onClick={() => remove(url)}
                aria-label={t("places.actions.delete", "Delete")}
                className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/heic,image/heif"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          // Keep the input value until approval so re-picking the same
          // file still fires onChange; cleared after a successful upload.
        }}
      />
      <button
        type="button"
        disabled={approving}
        onClick={() => inputRef.current?.click()}
        className="secondary-btn w-fit flex items-center gap-2 disabled:opacity-50"
      >
        {approving ? <Loader className="animate-spin" size={16} /> : <Plus size={16} />}
        {t("common.addImage", "Add Image")}
      </button>

      <MediaPreviewModal
        open={Boolean(staged)}
        kind="image"
        previewUrl={staged?.url ?? ""}
        fileName={staged?.file.name}
        approving={approving}
        onApprove={() => void approve()}
        onClear={() => {
          clear();
          if (inputRef.current) inputRef.current.value = "";
        }}
      />
    </div>
  );
};

export default ImageField;
