"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { SortDropdown } from "../../components";
import {
  CONTRIBUTOR_SCOPE_OPTIONS,
  CONTRIBUTOR_SORT_BY_OPTIONS,
  CONTRIBUTOR_STATUS_FILTER_OPTIONS,
} from "../../constants";

type AllContributorsFiltersProps = {
  status: string;
  scope: string;
  sortBy: string;
  onStatusChange: (value: string) => void;
  onScopeChange: (value: string) => void;
  onSortChange: (value: string) => void;
};

const AllContributorsFilters = ({
  status,
  scope,
  sortBy,
  onStatusChange,
  onScopeChange,
  onSortChange,
}: AllContributorsFiltersProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const statusOptions = CONTRIBUTOR_STATUS_FILTER_OPTIONS.map((option) => ({
    value: option.value,
    label: option.labelKey ? t(option.labelKey, option.label) : option.label,
  }));

  const scopeOptions = [
    { value: "all", label: t("common.allScopes", "All scopes") },
    ...CONTRIBUTOR_SCOPE_OPTIONS.map((option) => ({
      value: option.value,
      label: option.labelKey ? t(option.labelKey, option.label) : option.label,
    })),
  ];

  const sortOptions = CONTRIBUTOR_SORT_BY_OPTIONS.map((option) => ({
    value: option.value,
    label: option.labelKey ? t(option.labelKey, option.label) : option.label,
  }));

  return (
    <div className="mb-6 mt-8 flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center">
        <SortDropdown
          label={t("common.status", "Status")}
          options={statusOptions}
          value={status}
          onChange={onStatusChange}
        />
        <SortDropdown
          label={t("common.scope", "Scope")}
          options={scopeOptions}
          value={scope}
          onChange={onScopeChange}
        />
        <SortDropdown
          label={t("common.sortBy", "Sort by")}
          options={sortOptions}
          value={sortBy}
          onChange={onSortChange}
        />
      </div>
    </div>
  );
};

export default AllContributorsFilters;
