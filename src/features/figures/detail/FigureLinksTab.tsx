import React from "react";
import { LocaleWrapper } from "../../shared";
import DetailRow from "./DetailRow";
import type { FigureDetail } from "../model/types";

/** Links tab: external sources plus related figures. */
const FigureLinksTab = ({ data }: { data: FigureDetail }) => (
  <div className="flex flex-col gap-4">
    {(data.externalLinks ?? []).length === 0 && (
      <p className="text-sm text-gray-400">
        <LocaleWrapper item="figures.detail.noLinks" fallback="No external links yet" />
      </p>
    )}
    {(data.externalLinks ?? []).map((link, idx) => (
      <div
        key={link.id ?? `${link.title}-${idx}`}
        className="flex flex-col md:px-8 px-4 py-6 gap-2 bg-gray-txt-100 rounded-md w-full"
      >
        <p className="font-medium">{link.title}</p>
        <DetailRow label="Type" value={link.type} />
        <DetailRow label="URL" value={link.url} />
        <DetailRow label="Source" value={link.source} />
        <DetailRow label="Creator" value={link.creator} />
      </div>
    ))}
    {(data.relatedFigures ?? []).length > 0 && (
      <div className="flex flex-col md:px-8 px-4 py-6 gap-2 bg-gray-txt-100 rounded-md w-full">
        <h2 className="font-medium">
          <LocaleWrapper item="figures.detail.relatedTitle" fallback="Related Figures" />
        </h2>
        {(data.relatedFigures ?? []).map((rel) => (
          <p key={rel.id} className="text-sm">
            {rel.relatedFigure?.fullName ?? rel.relatedFigureId}
            {rel.relationNote ? ` — ${rel.relationNote}` : ""}
          </p>
        ))}
      </div>
    )}
  </div>
);

export default FigureLinksTab;
