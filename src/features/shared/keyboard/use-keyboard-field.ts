"use client";

import { useCallback, useRef } from "react";
import { useKeyboard } from "../components/keyboard-context";
import {
  createKeyboardFieldAdapter,
  isTextEntryElement,
  type TextEntryElement,
} from "./dom-field-adapter";

/**
 * Binds a managed text field to the shared virtual-keyboard adapter.
 * Managed fields are marked `data-keyboard-managed="true"` so the global
 * fallback focus listener leaves them alone while still covering every raw
 * input/textarea in the app.
 */
export function useKeyboardField<T extends TextEntryElement>() {
  const { setActiveField } = useKeyboard();
  const fieldRef = useRef<T | null>(null);

  const register = useCallback((element: T | null) => {
    fieldRef.current = element;
  }, []);

  const bind = useCallback(() => {
    const element = fieldRef.current;
    if (element && element.isConnected && isTextEntryElement(element)) {
      setActiveField(createKeyboardFieldAdapter(element));
    }
  }, [setActiveField]);

  return { fieldRef, register, bind };
}
