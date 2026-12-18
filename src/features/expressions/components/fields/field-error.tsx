"use client";

import React from "react";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs text-red-400">
      {message}
    </p>
  );
}
