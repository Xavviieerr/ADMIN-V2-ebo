"use client";

import { ArrowLeft } from "lucide-react";
import LocaleWrapper from "./locale-wrapper";
import { useAppBack } from "./navigation";

const GoBackButton = ({
  link,
  fallbackHref,
  onClick,
  className = "text-gray-300 hover:text-white hover:bg-[#2a2a2a] px-5 py-2 rounded-lg flex items-center gap-2",
}: {
  /**
   * @deprecated Use fallbackHref. Kept so older call sites keep compiling.
   */
  link?: string;
  fallbackHref?: string;
  onClick?: () => void;
  className?: string;
}) => {
  const goBack = useAppBack();

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() =>
          goBack({ fallbackHref: fallbackHref ?? link, onClick })
        }
        className={className}
      >
        <ArrowLeft className="h-4 w-4" />
        <LocaleWrapper item="common.back" />
      </button>
    </div>
  );
};

export default GoBackButton;
