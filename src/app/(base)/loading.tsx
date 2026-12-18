import GuonoLoader from "@/components/ui/GuonoLoader";
import { LocaleWrapper } from "@/features/shared";
import React from "react";

const Loading = () => {
  return (
    <div
      className="flex h-[70vh] items-center justify-center"
      aria-busy="true"
    >
      <GuonoLoader
        label={
          <LocaleWrapper item="common.loading" fallback="Loading..." />
        }
      />
    </div>
  );
};

export default Loading;
