"use client";

import { useId } from "react";

export function HoneypotField({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const inputId = useId();
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
      }}
    >
      <label htmlFor={inputId}>Website</label>
      <input
        id={inputId}
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
