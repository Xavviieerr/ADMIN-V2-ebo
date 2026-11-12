"use client";

import React, { createContext, useContext } from "react";
import {
  useCreateFolktaleForm,
  type CreateFolktaleFormController,
} from "../hooks/useFolktaleForm";

const AddFolktaleDraftContext =
  createContext<CreateFolktaleFormController | null>(null);

export default function AddFolktaleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const controller = useCreateFolktaleForm();
  return (
    <AddFolktaleDraftContext.Provider value={controller}>
      {children}
    </AddFolktaleDraftContext.Provider>
  );
}

export function useAddFolktaleDraft(): CreateFolktaleFormController {
  const value = useContext(AddFolktaleDraftContext);
  if (!value) {
    throw new Error("useAddFolktaleDraft must be used inside AddFolktaleProvider");
  }
  return value;
}
