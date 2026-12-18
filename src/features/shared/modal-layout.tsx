"use client";

import React, { ReactNode, useEffect } from "react";

type ModalLayoutProps = {
  size: "xl" | "2xl" | "3xl" | "4xl";
  children: ReactNode;
  /** When provided, clicking the backdrop or pressing Escape closes the modal.
   *  Omit it for confirm dialogs that must be answered explicitly. */
  onClose?: () => void;
};

const ModalLayout = ({ size = "2xl", children, onClose }: ModalLayoutProps) => {
  const sizeOptions: Record<"xl" | "2xl" | "3xl" | "4xl", string> = {
    "xl": "max-w-xl",
    "2xl": "max-w-2xl",
    "3xl": "max-w-3xl",
    "4xl": "max-w-4xl",
  };

  useEffect(() => {
    if (!onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <dialog
      className="flex justify-center items-center backdrop-blur-sm z-200 overflow-auto no-scrollbar fixed top-0 left-0 w-screen h-screen bg-black/20 p-4"
      aria-modal="true"
      onClick={(event) => {
        // Only a click on the backdrop itself closes — clicks inside the panel
        // bubble up to the dialog and must not dismiss it.
        if (onClose && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`flex flex-col items-center ${sizeOptions[size]} md:w-full w-[90%] max-h-[85vh] overflow-y-auto custom-scrollbar bg-gray-txt-100 rounded-lg md:p-10 px-4 py-6 gap-2 text-white`}
      >
        {children}
      </div>
    </dialog>
  );
};

export default ModalLayout;
