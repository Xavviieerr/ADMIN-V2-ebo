"use client";

import React, { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

// Repeat-entry section with a persistent side panel listing the items added
// so far — the layout the figures flow used before it was flattened into a
// single column. Add-fields sit LEFT, the added-items panel RIGHT, so the two
// never compete for the same column and the list stays visible while typing.
// Collapses to stacked on mobile.
//
// Generic over the item shape so biography entries, family members, timeline
// events, and external links all reuse it.
const RepeatSection = <T,>({
  title,
  listTitle,
  items,
  onChange,
  renderForm,
  renderSummary,
  addLabel,
  emptyLabel,
  onAdd,
  canAdd,
  validate,
  onEdit,
}: {
  title: string;
  /** Heading for the right-hand list. Defaults to "Added items". */
  listTitle?: string;
  items: T[];
  onChange: (next: T[]) => void;
  /** The add-fields, rendered in the LEFT column. renderForm receives the
   *  guarded add() — wire your Add button's onClick to it. */
  renderForm: (add: () => void) => React.ReactNode;
  /** One-line summary for the RIGHT panel list item. */
  renderSummary: (item: T) => React.ReactNode;
  addLabel?: string;
  emptyLabel?: string;
  /** Commit the new item. Runs only after validate/canAdd pass — the caller
   *  is responsible for pushing it into its draft array. */
  onAdd: () => void;
  /** Extra gate evaluated before add; return an error string to block. */
  canAdd?: () => string | null;
  /** Runs before adding; return an error string to block, or null to proceed. */
  validate?: () => string | null;
  /** Reopen an added item in the form. Rendered as a pencil beside delete. */
  onEdit?: (index: number) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [error, setError] = useState<string | null>(null);

  const add = () => {
    if (validate) {
      const msg = validate();
      if (msg) {
        setError(msg);
        return;
      }
    }
    if (canAdd) {
      const msg = canAdd();
      if (msg) {
        setError(msg);
        return;
      }
    }
    setError(null);
    onAdd();
  };

  return (
    <section className="flex flex-col gap-4 bg-gray-txt-100 rounded-md p-4 md:p-6 w-full">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-base font-medium">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-yellow-600 shrink-0" />
          <h2 className="text-white">{title}</h2>
        </div>
        <span className="text-sm text-gray-300">
          {t("figures.stages.addedCount", "Added")} ({items.length})
        </span>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-6 w-full items-start">
        {/* LEFT: add-fields */}
        <div className="flex flex-col gap-3 w-full">{renderForm(add)}</div>

        {/* RIGHT: persistent added-items panel */}
        <div className="flex flex-col gap-3 w-full md:border md:border-white/10 md:rounded-md md:p-4 bg-secondary-bg/40">
          <p className="text-sm font-medium text-gray-300">
            {listTitle ?? t("figures.stages.addedList", "Added items")} ({items.length})
          </p>

          {items.length === 0 ? (
            <p className="text-sm text-gray-400">
              {emptyLabel ?? t("figures.stages.emptyList", "Nothing added yet")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {items.map((item, index) => (
                <li
                  key={index}
                  className="group flex items-start justify-between gap-3 rounded-md border border-white/10 p-3 transition-colors hover:border-white/20"
                >
                  <div className="flex-1 min-w-0 text-sm text-gray-200">{renderSummary(item)}</div>
                  <div className="flex shrink-0 items-center gap-1">
                    {onEdit && (
                      <button
                        type="button"
                        aria-label={t("common.edit", "Edit")}
                        onClick={() => onEdit(index)}
                        className="rounded cursor-pointer p-1 text-gray-500 transition-colors hover:text-foreground-50"
                      >
                        <Pencil size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={t("common.remove", "Remove")}
                      onClick={() => onChange(items.filter((_, i) => i !== index))}
                      className="rounded cursor-pointer p-1 text-gray-500 transition-colors hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {t(error, error)}
            </p>
          )}
        </div>
      </div>

      {/* Add button spans both columns on desktop, full width on mobile */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={add}
          className="secondary-btn w-fit flex items-center gap-2"
        >
          <Plus size={16} />
          {addLabel ?? t("common.add", "Add")}
        </button>
      </div>
    </section>
  );
};

export default RepeatSection;
