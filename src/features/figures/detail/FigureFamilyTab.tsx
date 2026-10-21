import React from "react";
import { LocaleWrapper } from "../../shared";
import FigureEnumLabel from "./enum-label";
import DetailRow from "./DetailRow";
import type { FigureDetail } from "../model/types";

/** Family tab: one card per related person. */
const FigureFamilyTab = ({ data }: { data: FigureDetail }) => (
  <div className="flex flex-col gap-4">
    {(data.family ?? []).length === 0 && (
      <p className="text-sm text-gray-400">
        <LocaleWrapper item="figures.detail.noFamily" fallback="No family members yet" />
      </p>
    )}
    {(data.family ?? []).map((member) => (
      <div
        key={member.id ?? member.name}
        className="flex flex-col md:px-8 px-4 py-6 gap-2 bg-gray-txt-100 rounded-md w-full"
      >
        <p className="font-medium capitalize">{member.name}</p>
        <DetailRow
          label="Relationship"
          value={<FigureEnumLabel kind="relationship" value={member.relationship} />}
        />
        <DetailRow
          label="Occupation"
          value={<FigureEnumLabel kind="occupation" value={member.occupation} />}
        />
        <DetailRow label="Bio" value={member.bio} />
      </div>
    ))}
  </div>
);

export default FigureFamilyTab;
