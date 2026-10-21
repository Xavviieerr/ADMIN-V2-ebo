"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import RepeatSection from "./repeat-section";
import StageHeader from "./stage-header";
import FamilyMemberForm from "./family/family-member-form";
import { useFamilyMemberForm } from "./family/useFamilyMemberForm";
import { stageHref } from "./stage-nav";
import { figureRelationshipLabel } from "../model/filter-options";
import type { FamilyMember } from "../model/types";

const FamilyStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const form = useFamilyMemberForm();

  return (
    <>
      {stage === "family" && (
        <div className="dark-box w-full">
          <StageHeader
            titleKey="figures.stages.family"
            titleFallback="Family"
            hintKey="figures.form.familyHint"
            hintFallback="Who they were related to, and how each person is connected to them."
            onDone={() => router.push(stageHref("timelineLinks"))}
          />

          <div className="flex flex-col gap-6 w-full mt-8">
            <RepeatSection<FamilyMember>
              title={t("figures.form.familyTitle", "Family members")}
              items={form.family}
              onChange={form.setFamily}
              onEdit={form.edit}
              addLabel={
                form.editingIndex !== null ? t("common.update", "Update") : t("common.add", "Add")
              }
              emptyLabel={t("figures.detail.noFamily", "No family members yet")}
              onAdd={form.add}
              validate={form.validate}
              renderForm={() => <FamilyMemberForm form={form} />}
              renderSummary={(member) => (
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{member.name}</p>
                  <p className="text-xs text-gray-400">
                    {figureRelationshipLabel(member.relationship, locale)}
                  </p>
                </div>
              )}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default FamilyStage;
