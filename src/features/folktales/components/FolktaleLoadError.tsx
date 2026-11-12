import React from "react";
import Link from "next/link";
import { LocaleWrapper } from "@/features/shared";
import { FOLKTALES_LIST_PATH } from "../model/constants";

/**
 * Server-side load failure UI for the detail/edit pages. 404s are still routed
 * to `notFound()`; this is for network and upstream failures.
 */
const FolktaleLoadError = ({ message }: { message?: string }) => (
  <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
    <div
      role="alert"
      className="max-w-2xl mx-auto mt-16 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-4 text-center"
    >
      <p className="font-medium">
        <LocaleWrapper
          item="folktales.detail.loadFailed"
          fallback="Failed to load this folktale"
        />
      </p>
      {message && <p className="text-sm text-gray-300 break-words">{message}</p>}
      <Link href={FOLKTALES_LIST_PATH} className="secondary-btn">
        <LocaleWrapper item="folktales.detail.backToList" fallback="Back to folktales" />
      </Link>
    </div>
  </div>
);

export default FolktaleLoadError;
