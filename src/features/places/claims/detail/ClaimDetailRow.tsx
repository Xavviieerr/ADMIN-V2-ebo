import React from "react";

/** Label/value block used by the claim detail panels. */
const ClaimDetailRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1 w-full">
    <p className="text-xs text-gray-400">{label}</p>
    <div className="text-sm text-white">{children}</div>
  </div>
);

export default ClaimDetailRow;
