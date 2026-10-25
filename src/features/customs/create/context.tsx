"use client";

import React, { createContext, useContext } from "react";
import {
  useCreateCustomForm,
  type CreateCustomFormController,
} from "../hooks/useCustomForm";

const AddCustomDraftContext =
  createContext<CreateCustomFormController | null>(null);

export default function AddCustomProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const controller = useCreateCustomForm();
  return (
    <AddCustomDraftContext.Provider value={controller}>
      {children}
    </AddCustomDraftContext.Provider>
  );
}

export function useAddCustomDraft(): CreateCustomFormController {
  const value = useContext(AddCustomDraftContext);
  if (!value) {
    throw new Error("useAddCustomDraft must be used inside AddCustomProvider");
  }
  return value;
}
