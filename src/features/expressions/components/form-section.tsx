"use client";

import React from "react";

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-medium">{title}</h2>
        {description && <p className="text-xs text-gray-400">{description}</p>}
      </div>
      {children}
    </section>
  );
}
