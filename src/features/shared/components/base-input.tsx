"use client";
import React from "react";
import { useKeyboardField } from "../keyboard";

const BaseInput = ({
  label,
  value,
  setValue,
  placeholder,
  type = "text",
}: {
  label?: string;
  value: string;
  setValue: (value: string | number) => void;
  placeholder?: string;
  type?: string;
}) => {
  const { register, bind } = useKeyboardField<HTMLInputElement>();

  return (
    <div className="flex flex-col gap-2 w-full flex-1">
      {label && <label htmlFor={label}>{label}</label>}
      <input
        ref={register}
        type={type}
        id={label}
        data-keyboard-managed="true"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={bind}
        className="input"
      />
    </div>
  );
};

export default BaseInput;
