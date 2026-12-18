import React from "react";
import Link from "next/link";
import { LocaleWrapper } from "@/features/shared";
import { EXPRESSIONS_LIST_PATH } from "../model/constants";

const ExpressionDetailLoadError = ({ message }: { message?: string }) => (
  <div className="h-full min-h-0 overflow-y-auto p-3 text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
    <div
      role="alert"
      className="mx-auto mt-16 flex max-w-2xl flex-col items-center gap-4 rounded-md bg-gray-txt-100 p-6 text-center"
    >
      <p className="font-medium">
        <LocaleWrapper
          item="expressions.detail.loadFailed"
          fallback="Failed to load this expression"
        />
      </p>
      {message && message !== "Failed to load this expression" && (
        <p className="break-words text-sm text-gray-300">{message}</p>
      )}
      <Link href={EXPRESSIONS_LIST_PATH} className="secondary-btn">
        <LocaleWrapper
          item="expressions.detail.backToList"
          fallback="Back to expressions"
        />
      </Link>
    </div>
  </div>
);

export default ExpressionDetailLoadError;
