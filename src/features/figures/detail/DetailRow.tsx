import React from "react";

/** Label/value row used across the figure detail tabs. */
const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <p className="flex flex-wrap gap-2 max-md:text-sm">
    <span className="shrink-0">{label}:</span>{" "}
    <span className="text-gray-txt-50 break-words min-w-0">{value ?? "N/A"}</span>
  </p>
);

export default DetailRow;
