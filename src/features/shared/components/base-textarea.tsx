"use client";
import React from "react";
import { useKeyboardField } from "../keyboard";

const BaseTextArea = ({
  label,
  value,
  setValue,
  placeholder,
  maxLength,
  rows = 4,
  styling,
  inputRef,
}: {
  label?: string;
  value: string;
  setValue: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  styling?: string;
  /** Optional external handle, e.g. to read the caret position. */
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}) => {
  const { register, bind } = useKeyboardField<HTMLTextAreaElement>();

  const assignRef = (node: HTMLTextAreaElement | null) => {
    register(node);
    if (inputRef) inputRef.current = node;
  };

  return (
    <div className={`flex flex-col gap-2 w-full ${styling}`}>
      {label && <label htmlFor={label}>{label}</label>}
      <textarea
        ref={assignRef}
        id={label}
        data-keyboard-managed="true"
        placeholder={placeholder}
        rows={rows}
        value={value}
        maxLength={maxLength}
        onChange={(e) => setValue(e.target.value)}
        onFocus={bind}
        className="input"
      />
    </div>
  );
};

export default BaseTextArea;
