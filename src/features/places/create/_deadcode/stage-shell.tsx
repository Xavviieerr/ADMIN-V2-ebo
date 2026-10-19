"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

// Shared stage frame: title + desktop Done up top, sticky bottom Done bar
// on mobile (thumb reach). One component so all three stages behave alike.
const StageShell = ({
  title,
  onDone,
  children,
}: {
  title: string;
  onDone: () => void;
  children: React.ReactNode;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const label = t("places.form.doneBtn", "Done");

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-white font-medium text-lg">{title}</h2>

        <div className="hidden md:flex items-center gap-4">
          <button type="button" onClick={onDone} className="primary-btn font-medium">
            {label}
          </button>
        </div>
      </div>

      <div className="mt-8">{children}</div>

      {/* Spacer so the fixed mobile bar never covers content. */}
      <div aria-hidden="true" className="h-16 md:hidden" />
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/10 bg-[#18191f]/95 backdrop-blur px-4 py-3">
        <button
          type="button"
          onClick={onDone}
          className="primary-btn w-full font-medium"
          aria-label={label}
        >
          {label}
        </button>
      </div>
    </div>
  );
};

export default StageShell;
