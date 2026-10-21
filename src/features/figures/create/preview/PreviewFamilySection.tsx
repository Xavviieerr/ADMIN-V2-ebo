"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import PreviewSection from "./PreviewSection";
import { previewRelationship } from "./labels";
import type { FamilyMember } from "../../model/types";

const PreviewFamilySection = ({
  family,
  empty,
}: {
  family: FamilyMember[];
  empty: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <PreviewSection title={t("figures.stages.family", "Family")} stage="family">
      {family.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("figures.detail.noFamily", "No family members yet")}
        </p>
      ) : (
        family.map((member, index) => (
          <div
            key={member.id ?? index}
            className="flex flex-col gap-1 border border-white/10 rounded-md p-3"
          >
            <p className="font-medium">{member.name}</p>
            <p className="text-sm text-gray-300">
              {previewRelationship(member.relationship, locale, empty)}
            </p>
            {member.occupation && <p className="text-sm text-gray-300">{member.occupation}</p>}
            {member.bio && (
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{member.bio}</p>
            )}
            {member.dateOfBirth && (
              <p className="text-sm text-gray-300">{member.dateOfBirth}</p>
            )}
            {member.dateOfDeath && (
              <p className="text-sm text-gray-300">{member.dateOfDeath}</p>
            )}
            {member.marriageYear && (
              <p className="text-sm text-gray-300">{member.marriageYear}</p>
            )}
            {member.divorceYear && (
              <p className="text-sm text-gray-300">{member.divorceYear}</p>
            )}
          </div>
        ))
      )}
    </PreviewSection>
  );
};

export default PreviewFamilySection;
