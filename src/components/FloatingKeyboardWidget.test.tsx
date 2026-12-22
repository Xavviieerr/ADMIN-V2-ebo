import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import FloatingKeyboardWidget from "./FloatingKeyboardWidget";
import KeyboardProvider from "@/features/shared/components/keyboard-context";
import { BaseTextArea } from "@/features/shared";
import ModalLayout from "@/features/shared/modal-layout";
import { LocaleProvider } from "@/contexts/LocaleContext";

vi.mock("motion/react", () => ({
  motion: {
    div: ({
      children,
      drag: _drag,
      ...props
    }: React.HTMLAttributes<HTMLDivElement> & { drag?: boolean }) => (
      <div {...props}>{children}</div>
    ),
  },
}));

function ControlledModalField() {
  const [reason, setReason] = React.useState("hello");
  return (
    <>
      <BaseTextArea
        label="Reject reason"
        rows={3}
        value={reason}
        setValue={setReason}
      />
      <output data-testid="value">{reason}</output>
    </>
  );
}

describe("FloatingKeyboardWidget with a controlled textarea in a modal", () => {
  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });
  });

  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  it("types into the focused modal textarea at the caret without jumping", () => {
    render(
      <LocaleProvider>
        <KeyboardProvider>
          <FloatingKeyboardWidget />
          <ModalLayout size="2xl">
            <ControlledModalField />
          </ModalLayout>
        </KeyboardProvider>
      </LocaleProvider>,
    );

    const textarea = screen.getByLabelText(
      "Reject reason",
    ) as HTMLTextAreaElement;
    fireEvent.focus(textarea);
    textarea.setSelectionRange(2, 2);
    expect(textarea.value).toBe("hello");

    fireEvent.click(screen.getByLabelText("Toggle virtual keyboard"));

    const widget = document.querySelector(
      '[data-keyboard-widget="true"]',
    ) as HTMLElement;
    expect(widget).toBeTruthy();
    expect(widget.className).toContain("z-[1000]");

    const keyW = within(widget).getByText("w");
    fireEvent.mouseDown(keyW);

    expect(textarea.value).toBe("hewllo");
    expect(screen.getByTestId("value").textContent).toBe("hewllo");
    expect(textarea.selectionStart).toBe(3);
    expect(textarea.selectionEnd).toBe(3);
    expect(document.activeElement).toBe(textarea);

    textarea.setSelectionRange(1, 3);
    const keyZ = within(widget).getByText("z");
    fireEvent.mouseDown(keyZ);

    expect(textarea.value).toBe("hzllo");
    expect(screen.getByTestId("value").textContent).toBe("hzllo");
    expect(textarea.selectionStart).toBe(2);
    expect(textarea.selectionEnd).toBe(2);
  });

  it("covers raw fields focused through the global focusin fallback", () => {
    render(
      <LocaleProvider>
        <KeyboardProvider>
          <FloatingKeyboardWidget />
          <input data-testid="raw-input" defaultValue="ab" />
        </KeyboardProvider>
      </LocaleProvider>,
    );

    const input = screen.getByTestId("raw-input") as HTMLInputElement;
    act(() => {
      input.focus();
      input.setSelectionRange(1, 1);
    });

    fireEvent.click(screen.getByLabelText("Toggle virtual keyboard"));
    const widget = document.querySelector(
      '[data-keyboard-widget="true"]',
    ) as HTMLElement;
    fireEvent.mouseDown(within(widget).getByText("c"));

    expect(input.value).toBe("acb");
    expect(input.selectionStart).toBe(2);
  });
});
