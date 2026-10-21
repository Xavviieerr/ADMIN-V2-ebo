"use client";

import React from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/** Preview: sticky cover image plus a thumbnail strip. */
const PreviewGallery = ({ name, gallery }: { name: string; gallery: string[] }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col md:col-span-2 md:px-4 px-0 md:py-6 md:bg-gray-txt-100 rounded-md w-full h-fit md:sticky top-0 gap-5">
      <div className="w-full md:h-68 h-40 bg-secondary-bg rounded-md max-md:mb-5">
        <div className="relative w-full max-h-full h-full aspect-video max-md:border border-gray-50/50 border-dashed rounded-md">
          {gallery.length > 0 && (
            <Image
              src={gallery[0]}
              alt={name}
              fill
              unoptimized
              className="object-contain rounded-md"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          )}
        </div>

        {gallery.length === 0 && (
          <div className="flex flex-col justify-center items-center gap-5 w-full h-full border border-gray-50/50 border-dashed rounded-md">
            <ImageOff size={28} strokeWidth={1.2} />
            <p>{t("places.detail.noImages", "No images")}</p>
          </div>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="flex w-full overflow-x-auto custom-scrollbar gap-2 pb-2">
          {gallery.slice(1).map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={url}
              src={url}
              alt={name}
              className="w-24 h-24 rounded-md object-cover shrink-0"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PreviewGallery;
