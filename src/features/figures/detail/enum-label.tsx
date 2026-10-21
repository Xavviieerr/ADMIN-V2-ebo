"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import {
  figureGenderLabel,
  figureOccupationLabel,
  figureRelationshipLabel,
} from "../model/filter-options";

/**
 * Server-rendered detail views can't call `useLocale` themselves, so enum
 * values are passed through this small client island. Occupation and family
 * relationship are fixed sets of Urhobo backend literals (e.g. `ọdjonẹ`,
 * `ọsẹ`), and gender is a backend literal too (`male`/`female`), so all three
 * must be shown in the active language rather than as the raw contract value.
 */
const FigureEnumLabel = ({
  kind,
  value,
}: {
  kind: "occupation" | "relationship" | "gender";
  value?: string | null;
}) => {
  const { locale } = useLocale();
  if (!value) return null;

  return (
    <>
      {kind === "occupation"
        ? figureOccupationLabel(value, locale)
        : kind === "relationship"
          ? figureRelationshipLabel(value, locale)
          : figureGenderLabel(value, locale)}
    </>
  );
};

export default FigureEnumLabel;
