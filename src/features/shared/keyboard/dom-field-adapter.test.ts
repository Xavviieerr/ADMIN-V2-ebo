import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createKeyboardFieldAdapter,
  isTextEntryElement,
} from "./dom-field-adapter";

function makeInput(attrs: Partial<HTMLInputElement> = {}) {
  const input = document.createElement("input");
  input.type = "text";
  Object.assign(input, attrs);
  document.body.appendChild(input);
  return input;
}

function makeTextarea(attrs: Partial<HTMLTextAreaElement> = {}) {
  const textarea = document.createElement("textarea");
  Object.assign(textarea, attrs);
  document.body.appendChild(textarea);
  return textarea;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("isTextEntryElement", () => {
  it("accepts editable text inputs and textareas", () => {
    expect(isTextEntryElement(makeInput())).toBe(true);
    expect(isTextEntryElement(makeInput({ type: "search" }))).toBe(true);
    expect(isTextEntryElement(makeInput({ type: "email" }))).toBe(true);
    expect(isTextEntryElement(makeTextarea())).toBe(true);
  });

  it("rejects non-text types, disabled, read-only and non-elements", () => {
    expect(isTextEntryElement(makeInput({ type: "number" }))).toBe(false);
    expect(isTextEntryElement(makeInput({ type: "checkbox" }))).toBe(false);
    expect(isTextEntryElement(makeInput({ disabled: true }))).toBe(false);
    expect(isTextEntryElement(makeTextarea({ readOnly: true }))).toBe(false);
    expect(isTextEntryElement(document.createElement("div"))).toBe(false);
    expect(isTextEntryElement(null)).toBe(false);
  });
});

describe("createKeyboardFieldAdapter", () => {
  it("inserts at the live caret position in the middle of text", () => {
    const input = makeInput();
    input.value = "abc";
    input.focus();
    input.setSelectionRange(1, 1);
    const adapter = createKeyboardFieldAdapter(input);
    const inputSpy = vi.fn();
    input.addEventListener("input", inputSpy);

    const next = adapter.insertText("Z");

    expect(next).toBe("aZbc");
    expect(input.value).toBe("aZbc");
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(2);
    expect(inputSpy).toHaveBeenCalledTimes(1);
  });

  it("replaces the current selection", () => {
    const textarea = makeTextarea();
    textarea.value = "hello";
    textarea.focus();
    textarea.setSelectionRange(2, 4);
    const adapter = createKeyboardFieldAdapter(textarea);

    const next = adapter.insertText("X");

    expect(next).toBe("heXo");
    expect(textarea.value).toBe("heXo");
    expect(textarea.selectionStart).toBe(3);
    expect(textarea.selectionEnd).toBe(3);
  });

  it("respects maxLength and drops extra characters", () => {
    const input = makeInput({ maxLength: 4 });
    input.value = "ab";
    input.focus();
    input.setSelectionRange(2, 2);
    const adapter = createKeyboardFieldAdapter(input);

    expect(adapter.insertText("xyz")).toBe("abxy");
    expect(adapter.insertText("q")).toBeNull();
    expect(input.value).toBe("abxy");
  });

  it("deletes selections first and then collapses backwards", () => {
    const input = makeInput();
    input.value = "abcdef";
    input.focus();
    input.setSelectionRange(1, 4);
    const adapter = createKeyboardFieldAdapter(input);

    expect(adapter.deleteBackward()).toBe("aef");
    expect(input.selectionStart).toBe(1);

    input.setSelectionRange(1, 1);
    expect(adapter.deleteBackward()).toBe("ef");
    expect(input.selectionStart).toBe(0);

    expect(adapter.deleteBackward()).toBeNull();
    expect(input.value).toBe("ef");
  });

  it("removes a full surrogate pair when backspacing an emoji", () => {
    const input = makeInput();
    input.value = "a😀";
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    const adapter = createKeyboardFieldAdapter(input);

    expect(adapter.deleteBackward()).toBe("a");
    expect(input.selectionStart).toBe(1);
  });

  it("returns null when the element is disconnected", () => {
    const input = makeInput();
    input.value = "abc";
    const adapter = createKeyboardFieldAdapter(input);
    input.remove();

    expect(adapter.insertText("x")).toBeNull();
    expect(adapter.deleteBackward()).toBeNull();
  });

  it("reads selection/caret live and restores a requested selection", () => {
    const textarea = makeTextarea();
    textarea.value = "hello world";
    document.body.appendChild(textarea);
    const adapter = createKeyboardFieldAdapter(textarea);

    textarea.setSelectionRange(2, 5);
    expect(adapter.getSelection()).toEqual({ start: 2, end: 5 });
    expect(adapter.getCursorPos()).toBe(2);
    expect(adapter.getValue()).toBe("hello world");

    adapter.setSelection(4, 7);
    expect(document.activeElement).toBe(textarea);
    expect(textarea.selectionStart).toBe(4);
    expect(textarea.selectionEnd).toBe(7);

    adapter.setCursorPos(99);
    expect(textarea.selectionStart).toBe("hello world".length);
  });

  it("writes through the native setter so controlled inputs see the change", () => {
    const input = makeInput();
    input.value = "before";
    const adapter = createKeyboardFieldAdapter(input);
    const onChange = vi.fn((event: Event) => {
      (event.target as HTMLInputElement).value = (
        event.target as HTMLInputElement
      ).value.toUpperCase();
    });
    input.addEventListener("input", onChange);

    adapter.setValue("after", { start: 2, end: 4 });

    expect(input.value).toBe("AFTER");
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(4);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
