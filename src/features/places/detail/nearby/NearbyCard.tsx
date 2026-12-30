"use client";

import React from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { placeDetailHref } from "../../model/routes";
import { PLACE_TYPE_OPTIONS, placeTypeLabel } from "../../model/filter-options";
import type { NearbyPlace } from "../../model/types";

/** One nearby result. Links only when the backend supplied an id. */
const NearbyCard = ({ item }: { item: NearbyPlace }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();

  const name = item.name?.trim() || t("places.nearby.unnamed", "Unnamed place");
  const typeOption = PLACE_TYPE_OPTIONS.find((option) => option.value === item.type);
  const typeLabel = item.type
    ? t(typeOption?.labelKey ?? "", typeOption?.label ?? placeTypeLabel(item.type))
    : "";
  const locationText = [item.location?.city, item.location?.state, item.location?.country]
    .filter(Boolean)
    .join(", ");

  const body = (
    <>
      {item.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.coverImage} alt={name} className="h-36 w-full rounded-md object-cover" />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-36 w-full items-center justify-center rounded-md bg-secondary-bg"
        >
          <MapPin className="text-gray-600" size={28} />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <p className="font-medium text-white">{name}</p>
        {typeLabel && <p className="text-xs capitalize text-gray-400">{typeLabel}</p>}
        {locationText && (
          <p className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={12} aria-hidden="true" />
            {locationText}
          </p>
        )}
      </div>
    </>
  );

  // The item shape is unverified, so only render a link when the backend gave
  // us an id — otherwise show a non-interactive card instead of a dead route.
  if (!item.id) {
    return (
      <div
        className="flex flex-col gap-3 rounded-md bg-gray-txt-100 p-3"
        title={t("places.nearby.notLinked", "This place has no id, so it cannot be opened")}
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={withOrigin(placeDetailHref(item.id), origin)}
      className="flex flex-col gap-3 rounded-md bg-gray-txt-100 p-3 transition-colors hover:bg-secondary-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
    >
      {body}
    </Link>
  );
};

export default NearbyCard;
