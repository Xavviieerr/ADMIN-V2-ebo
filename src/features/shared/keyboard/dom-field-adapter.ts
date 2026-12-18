// DOM-backed virtual-keyboard field adapter.
// Reads value/selection live from the element on every key press so caret
// position never goes stale, and writes through the native value setter +
// input event so both controlled React inputs and raw/uncontrolled fields work.

export type TextEntryElement = HTMLInputElement | HTMLTextAreaElement;

export type KeyboardSelection = {
  start: number;
  end: number;
};

export type KeyboardFieldAdapter = {
  element: TextEntryElement;
  getValue: () => string;
  getSelection: () => KeyboardSelection;
  getCursorPos: () => number;
  setSelection: (start: number, end?: number) => void;
  setCursorPos: (position: number) => void;
  setValue: (value: string, selection?: KeyboardSelection) => void;
  insertText: (text: string) => string | null;
  deleteBackward: () => string | null;
};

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

const activeOwner = new WeakMap<TextEntryElement, symbol>();

export function isTextEntryElement(
  target: EventTarget | null,
): target is TextEntryElement {
  if (typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement) {
    return !target.disabled && !target.readOnly;
  }

  if (typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement) {
    return (
      !target.disabled &&
      !target.readOnly &&
      !NON_TEXT_INPUT_TYPES.has(target.type)
    );
  }

  return false;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function readSelection(element: TextEntryElement): KeyboardSelection {
  const length = element.value.length;
  try {
    const rawStart = element.selectionStart;
    const rawEnd = element.selectionEnd;
    const start =
      typeof rawStart === "number" && Number.isFinite(rawStart)
        ? clamp(rawStart, 0, length)
        : length;
    const end =
      typeof rawEnd === "number" && Number.isFinite(rawEnd)
        ? Math.max(start, clamp(rawEnd, 0, length))
        : start;
    return { start, end };
  } catch {
    return { start: length, end: length };
  }
}

function setSelectionRaw(
  element: TextEntryElement,
  start: number,
  end: number,
): void {
  if (!element.isConnected) return;
  const length = element.value.length;
  const safeStart = clamp(start, 0, length);
  const safeEnd = clamp(Math.max(end, safeStart), safeStart, length);
  try {
    element.setSelectionRange(safeStart, safeEnd);
  } catch {
    // Some input types do not expose a text selection range.
  }
}

function commitSelection(
  element: TextEntryElement,
  selection: KeyboardSelection,
  focus: boolean,
): void {
  if (!element.isConnected) return;

  if (
    focus &&
    typeof document !== "undefined" &&
    document.activeElement !== element
  ) {
    try {
      element.focus({ preventScroll: true });
    } catch {
      try {
        element.focus();
      } catch {
        // Element cannot currently receive focus.
      }
    }
  }

  setSelectionRaw(element, selection.start, selection.end);
}

function scheduleAfterPaint(callback: () => void): void {
  if (typeof queueMicrotask === "function") queueMicrotask(callback);
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(callback);
    return;
  }
  if (typeof window !== "undefined") {
    window.setTimeout(callback, 0);
  }
}

export function createKeyboardFieldAdapter(
  element: TextEntryElement,
): KeyboardFieldAdapter {
  // Each adapter owns the element; older adapters for the same element become
  // stale and their deferred caret restores are ignored.
  const owner = Symbol("keyboard-field");
  activeOwner.set(element, owner);
  let restoreToken = 0;

  const isCurrentOwner = () => activeOwner.get(element) === owner;

  const restoreLater = (selection: KeyboardSelection) => {
    const token = ++restoreToken;
    scheduleAfterPaint(() => {
      if (token !== restoreToken) return;
      if (!isCurrentOwner() || !element.isConnected) return;
      if (
        typeof document !== "undefined" &&
        document.activeElement !== element
      ) {
        // Focus moved to another field; never steal it back.
        return;
      }
      setSelectionRaw(element, selection.start, selection.end);
    });
  };

  const applyValue = (value: string, requested: KeyboardSelection) => {
    if (!element.isConnected) return;

    const length = value.length;
    const start = clamp(requested.start, 0, length);
    const end = clamp(Math.max(requested.end, start), start, length);
    const selection = { start, end };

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

    commitSelection(element, selection, true);
    restoreLater(selection);
  };

  const insertText = (text: string): string | null => {
    if (!element.isConnected) return null;

    const value = element.value;
    const selection = readSelection(element);
    const selectedLength = selection.end - selection.start;
    let insertion = text;

    const maxLength = element.maxLength;
    if (typeof maxLength === "number" && maxLength >= 0) {
      const available = maxLength - (value.length - selectedLength);
      if (available <= 0) return null;
      if (insertion.length > available) {
        insertion = insertion.slice(0, available);
      }
    }

    if (insertion.length === 0) return null;

    const nextValue =
      value.slice(0, selection.start) +
      insertion +
      value.slice(selection.end);
    const nextPosition = selection.start + insertion.length;
    applyValue(nextValue, { start: nextPosition, end: nextPosition });
    return nextValue;
  };

  const deleteBackward = (): string | null => {
    if (!element.isConnected) return null;

    const value = element.value;
    const selection = readSelection(element);

    if (selection.start !== selection.end) {
      const nextValue =
        value.slice(0, selection.start) + value.slice(selection.end);
      applyValue(nextValue, {
        start: selection.start,
        end: selection.start,
      });
      return nextValue;
    }

    if (selection.start <= 0) return null;

    let deleteFrom = selection.start - 1;
    const code = value.charCodeAt(deleteFrom);
    if (code >= 0xdc00 && code <= 0xdfff && deleteFrom > 0) {
      const previous = value.charCodeAt(deleteFrom - 1);
      if (previous >= 0xd800 && previous <= 0xdbff) {
        deleteFrom -= 1;
      }
    }

    const nextValue =
      value.slice(0, deleteFrom) + value.slice(selection.start);
    applyValue(nextValue, { start: deleteFrom, end: deleteFrom });
    return nextValue;
  };

  return {
    element,
    getValue: () => element.value,
    getSelection: () => readSelection(element),
    getCursorPos: () => readSelection(element).start,
    setSelection: (start, end = start) => {
      commitSelection(element, { start, end: Math.max(start, end) }, true);
    },
    setCursorPos: (position) => {
      const selection = { start: position, end: position };
      commitSelection(element, selection, true);
      restoreLater(selection);
    },
    setValue: (value, selection) => {
      if (selection) {
        applyValue(value, selection);
        return;
      }
      const current = readSelection(element);
      applyValue(value, {
        start: clamp(current.start, 0, value.length),
        end: clamp(current.end, 0, value.length),
      });
    },
    insertText,
    deleteBackward,
  };
}
