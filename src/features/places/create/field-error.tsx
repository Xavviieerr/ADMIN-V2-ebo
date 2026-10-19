"use client";

import React from "react";

export type FieldErrors = Partial<Record<string, string>>;

const FieldError = ({
  errors,
  field,
  t,
}: {
  errors: FieldErrors;
  field: string;
  t: (key: string, fallback: string) => string;
}) =>
  errors[field] ? (
    <p role="alert" className="text-sm text-red-400">
      {t(errors[field] as string, errors[field] as string)}
    </p>
  ) : null;

export default FieldError;
