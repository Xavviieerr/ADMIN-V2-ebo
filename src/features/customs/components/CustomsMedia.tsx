"use client";

import { Loader, Plus, X } from "lucide-react";
import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import MediaPreviewModal from "@/features/shared/components/media-preview-modal";
import { useStagedMediaFile } from "@/features/shared/hooks/useStagedMediaFile";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { uploadCustomImage } from "../api/customs";
import { getCustomsErrorMessage } from "../api/errors";
import { isValidVideoUrl } from "../model/validation";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/**
 * Stages a local object URL first and uploads only after the admin approves the
 * preview, matching the Figures/Places media pattern.
 *
 * Customs uploads intentionally remain separate from the shared figure
 * uploader: POST /customs/image/upload only accepts `imageFile` and must never
 * receive `preferredFormat` or `quality`.
 */
function useCustomImagePicker(onUploaded: (url: string) => void) {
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
        t("customs.validation.invalidImage", "Please select an image file"),
      );
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(
        t(
          "customs.validation.fileTooLarge",
          "Images must be 3 MB or smaller",
        ),
      );
      return;
    }

    stage(file);
  };

  const approve = async () => {
    if (!staged) return;
    setUploading(true);
    try {
      const sizes = await uploadCustomImage(
        staged.file,
        tokenStorage.getAccessToken(),
      );
      onUploaded(sizes.original);
      clear();
    } catch (error) {
      toast.error(
        getCustomsErrorMessage(
          error,
          t("customs.validation.imageUploadFailed", "Failed to upload image"),
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  return {
    inputRef,
    uploading,
    pick,
    handleChange,
    staged,
    clear,
    approve,
  };
}

export function CustomsCoverField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { inputRef, uploading, pick, handleChange, staged, clear, approve } =
    useCustomImagePicker(onChange);

  return (
    <div className="flex flex-col gap-2">
      <span>{label}</span>
      <div
        role="button"
        tabIndex={0}
        onClick={pick}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            pick();
          }
        }}
        className="aspect-[4/3] w-full flex items-center justify-center bg-gray-txt-50/10 rounded-md relative overflow-hidden border border-gray-txt-50/40 hover:border-gray-txt-50/70 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="w-full h-full object-contain" />
        )}
        {!value && !uploading && <Plus size={64} strokeWidth={1.2} />}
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
        onChange={handleChange}
      />
      {value && (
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

export function CustomsGalleryField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { inputRef, uploading, pick, handleChange, staged, clear, approve } =
    useCustomImagePicker((url) => onChange([...values, url]));

  return (
    <div className="flex flex-col gap-2">
      <span>{label}</span>
      <div className="flex flex-wrap gap-3">
        {values.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="relative h-24 w-24 rounded-md overflow-hidden bg-gray-txt-50/10 border border-white/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`${label} ${index + 1}`}
              className="h-full w-full object-contain"
            />
            <button
              type="button"
              aria-label={`${t("common.delete", "Delete")} ${index + 1}`}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={pick}
          disabled={uploading}
          className="h-24 w-24 rounded-md border border-dashed border-gray-txt-50/40 flex items-center justify-center hover:border-gray-txt-50/70 disabled:opacity-50"
          aria-label={label}
        >
          {uploading ? (
            <Loader size={20} className="animate-spin" />
          ) : (
            <Plus size={24} />
          )}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleChange}
      />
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

export function CustomsVideoList({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [input, setInput] = useState("");

  const add = () => {
    const value = input.trim();
    if (!value) return;
    if (!isValidVideoUrl(value)) {
      toast.error(
        t(
          "customs.validation.videoUrlInvalid",
          "Video links must be full web addresses (https://…)",
        ),
      );
      return;
    }
    if (!values.includes(value)) onChange([...values, value]);
    setInput("");
  };

  return (
    <div className="flex flex-col gap-2">
      <span>{label}</span>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((url) => (
            <span
              key={url}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-txt-50/40 text-xs max-w-full"
            >
              <span className="truncate">{url}</span>
              <button
                type="button"
                aria-label={`${t("common.delete", "Delete")} ${url}`}
                onClick={() => onChange(values.filter((item) => item !== url))}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-3">
        <input
          type="url"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          placeholder="https://…"
          className="input"
        />
        <button type="button" onClick={add} className="secondary-btn font-medium">
          <Plus strokeWidth={1.4} />
        </button>
      </div>
    </div>
  );
}
