import React from "react";

// Shared section + row primitives for the places feature. Used by BOTH
// the create-wizard preview (read-only review sheet) and the single-place
// detail, so approving in preview shows exactly what detail renders.
export function SectionCard({
  title,
  action,
  children,
  className = "",
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col px-8 py-6 gap-3 bg-gray-txt-100 rounded-md w-full ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-base font-medium">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-yellow-600 shrink-0" />
          <h2 className="text-white">{title}</h2>
        </div>
        {action}
      </div>
      <div className="flex flex-col gap-4 w-full mt-2">{children}</div>
    </section>
  );
}

export function DetailRow({
  label,
  value,
}: {
  label: React.ReactNode;
  value: string | number | null | undefined;
}) {
  return (
    <p className="flex flex-wrap gap-2 max-md:text-sm">
      <span className="shrink-0 text-gray-300">{label}:</span>{" "}
      <span className="text-gray-txt-50 break-words min-w-0">{value ?? "N/A"}</span>
    </p>
  );
}

export function formatCoord(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "N/A";
  return String(value);
}
