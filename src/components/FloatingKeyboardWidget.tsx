"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Keyboard } from "lucide-react";
import CustomKeyboard from "@/features/shared/components/custom-keyboard";
import { useKeyboard } from "@/features/shared/components/keyboard-context";

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "date",
  "datetime-local",
  "file",
  "hidden",
  "image",
  "month",
  "number",
  "radio",
  "range",
  "reset",
  "submit",
  "time",
  "week",
]);

function isTextEntryElement(
  target: EventTarget | null,
): target is HTMLInputElement | HTMLTextAreaElement {
  if (target instanceof HTMLTextAreaElement) {
    return !target.disabled && !target.readOnly;
  }

  if (target instanceof HTMLInputElement) {
    return (
      !target.disabled &&
      !target.readOnly &&
      !NON_TEXT_INPUT_TYPES.has(target.type)
    );
  }

  return false;
}

function createDomActiveField(
  element: HTMLInputElement | HTMLTextAreaElement,
) {
  const getCursorPos = () => {
    try {
      return element.selectionStart ?? element.value.length;
    } catch {
      return element.value.length;
    }
  };

  return {
    getValue: () => element.value,
    setValue: (value: string) => {
      if (!element.isConnected) return;

      const prototype =
        element instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;

      if (setter) {
        setter.call(element, value);
      } else {
        element.value = value;
      }

      element.dispatchEvent(
        new Event("input", { bubbles: true, cancelable: true }),
      );
      element.dispatchEvent(
        new Event("change", { bubbles: true, cancelable: true }),
      );
    },
    getCursorPos,
    setCursorPos: (position: number) => {
      if (!element.isConnected) return;

      requestAnimationFrame(() => {
        if (!element.isConnected) return;
        try {
          element.focus({ preventScroll: true });
          element.setSelectionRange(position, position);
        } catch {
          // Some input types do not expose a text selection range.
        }
      });
    },
  };
}

export default function FloatingKeyboardWidget() {
  const lastFocusedInputRef = useRef<
    HTMLInputElement | HTMLTextAreaElement | null
  >(null);
  const { activeField, showKeyboard, setShowKeyboard, setActiveField } =
    useKeyboard();

  const bindElement = useCallback(
    (element: HTMLInputElement | HTMLTextAreaElement, force = false) => {
      lastFocusedInputRef.current = element;

      // BaseInput/BaseTextArea already register a React-aware field adapter.
      if (!force && element.dataset.keyboardManaged === "true") return;

      setActiveField(createDomActiveField(element));
    },
    [setActiveField],
  );

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!isTextEntryElement(target)) return;
      bindElement(target);
    };

    document.addEventListener("focusin", handleFocusIn);
    return () => document.removeEventListener("focusin", handleFocusIn);
  }, [bindElement]);

  const handleToggleKeyboard = () => {
    if (!showKeyboard) {
      const activeElement = document.activeElement;
      if (isTextEntryElement(activeElement)) {
        bindElement(
          activeElement,
          activeElement.dataset.keyboardManaged === "true" && !activeField,
        );
      } else {
        const lastInput = lastFocusedInputRef.current;
        if (lastInput?.isConnected) {
          bindElement(
            lastInput,
            lastInput.dataset.keyboardManaged === "true" && !activeField,
          );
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
        className={`${showKeyboard && "max-md:hidden"} floating-keyboard-toggle fixed bottom-6 left-6 md:left-auto md:right-6 z-999 flex items-center justify-center w-14 h-14 rounded-full bg-foreground text-[#1e1e1e] shadow-lg hover:bg-[#f0d4a0] transition-all duration-200 hover:scale-110 active:scale-95`}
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
