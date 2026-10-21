"use client";

import React from "react";
import { ErrorWidget } from "@/features/shared";
import type { RelatedPlaceEntry } from "../model/types";
import RelatedPlaceSearch from "./related/RelatedPlaceSearch";
import RelatedPlaceList from "./related/RelatedPlaceList";
import RemoveRelatedDialog from "./related/RemoveRelatedDialog";
import { useRelatedPlaces } from "./related/useRelatedPlaces";

/**
 * Related-places manager. State and API interaction live in
 * `useRelatedPlaces`; this shell composes the search, list and dialog.
 */
const RelatedSection = ({
  placeId,
  initial,
}: {
  placeId: string;
  initial: RelatedPlaceEntry[];
}) => {
  const controller = useRelatedPlaces(placeId, initial);

  return (
    <div className="flex flex-col gap-6">
      <RelatedPlaceSearch controller={controller} />

      <ErrorWidget message={controller.error} action={controller.clearError} />

      <RelatedPlaceList controller={controller} />

      <RemoveRelatedDialog controller={controller} />
    </div>
  );
};

export default RelatedSection;
