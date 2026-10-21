import React from "react";
import { LocaleWrapper } from "../../shared";

/** Verification badge used in the place header. */
const VerificationChip = ({ status }: { status: string }) => {
  const key =
    status === "community_verified"
      ? "places.verification.communityVerified"
      : status === "guono_verified"
        ? "places.verification.guonoVerified"
        : "places.verification.unverified";
  const fallback = status.replaceAll("_", " ");
  return (
    <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-gray-200 capitalize">
      <LocaleWrapper item={key} fallback={fallback} />
    </span>
  );
};

export default VerificationChip;
