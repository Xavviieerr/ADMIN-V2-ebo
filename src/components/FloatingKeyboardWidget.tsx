"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Keyboard } from "lucide-react";
import CustomKeyboard from "@/features/shared/components/custom-keyboard";
import { useKeyboard } from "@/features/shared/components/keyboard-context";
import {
  createKeyboardFieldAdapter,
  isTextEntryElement,
  type TextEntryElement,
} from "@/features/shared/keyboard";

export default function FloatingKeyboardWidget() {
  const lastFocusedInputRef = useRef<TextEntryElement | null>(null);
  const { activeField, showKeyboard, setShowKeyboard, setActiveField } =
    useKeyboard();

  const bindElement = useCallback(
    (element: TextEntryElement) => {
      lastFocusedInputRef.current = element;
      setActiveField(createKeyboardFieldAdapter(element));
    },
    [setActiveField],
  );

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!isTextEntryElement(target)) return;
      // Managed fields bind themselves via useKeyboardField on focus.
      if (
        target instanceof HTMLElement &&
        target.dataset.keyboardManaged === "true"
      ) {
        return;
      }
      bindElement(target);
    };

    // Capture phase catches focus on raw, controlled and portalled fields.
    document.addEventListener("focusin", handleFocusIn, true);
    return () => document.removeEventListener("focusin", handleFocusIn, true);
  }, [bindElement]);

  const handleToggleKeyboard = () => {
    if (!showKeyboard) {
      const activeElement = document.activeElement;
      if (isTextEntryElement(activeElement)) {
        bindElement(activeElement);
      } else {
        const previousActive = activeField?.element ?? null;
        const lastInput = lastFocusedInputRef.current;
        if (
          previousActive?.isConnected &&
          isTextEntryElement(previousActive)
        ) {
          bindElement(previousActive);
        } else if (lastInput?.isConnected && isTextEntryElement(lastInput)) {
          bindElement(lastInput);
        } else {
          setActiveField(null);
        }
      }
    }

    setShowKeyboard((current) => !current);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={handleToggleKeyboard}
        className={`${showKeyboard && "max-md:hidden"} floating-keyboard-toggle fixed bottom-6 left-6 md:left-auto md:right-6 z-[900] flex items-center justify-center w-14 h-14 rounded-full bg-foreground text-[#1e1e1e] shadow-lg hover:bg-[#f0d4a0] transition-all duration-200 hover:scale-110 active:scale-95`}
        aria-label="Toggle virtual keyboard"
        title="Virtual Keyboard"
      >
        <Keyboard className="h-6 w-6" />
      </button>

      <CustomKeyboard
        value=""
        handleChange={() => {}}
        onClose={() => setShowKeyboard(false)}
      />
    </>
  );
}
