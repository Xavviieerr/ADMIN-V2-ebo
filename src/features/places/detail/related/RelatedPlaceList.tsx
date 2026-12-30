"use client";

import React from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { placeDetailHref } from "../../model/routes";
import type { RelatedController } from "./useRelatedPlaces";

/** Current related places, with a remove affordance for editors. */
const RelatedPlaceList = ({ controller }: { controller: RelatedController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const { relations, setConfirmRemove } = controller;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 gap-4 bg-gray-txt-100 rounded-md w-full">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>{t("places.detail.relatedTitle", "Related Places")}</h2>
      </div>

      {relations.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("places.detail.noRelated", "No related places yet")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {relations.map((rel) => (
            <li
              key={rel.id}
              className="flex items-center justify-between gap-3 border border-white/10 rounded-lg px-4 py-3"
            >
              <Link
                href={withOrigin(placeDetailHref(rel.relatedPlaceId), origin)}
                className="font-medium capitalize hover:underline truncate"
              >
                {rel.relatedPlace?.name ?? rel.relatedPlaceId}
              </Link>
              <div className="flex items-center gap-3 shrink-0">
                {rel.relationNote && (
                  <span className="text-xs text-gray-400 truncate max-w-40 hidden sm:inline">
                    {rel.relationNote}
                  </span>
                )}
                <PermissionGate permission="edit_place">
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(rel)}
                    aria-label={t("places.actions.removeRelatedTitle", "Remove Related Place")}
                    className="text-base-red cursor-pointer"
                  >
                    <Trash2 size={20} strokeWidth={1.5} />
                  </button>
                </PermissionGate>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RelatedPlaceList;
