"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Hourglass } from "lucide-react";

/**
 * Date entry for figure dates.
 *
 * POST /figures only accepts two shapes (probed against the dev backend):
 *   - a full calendar date  "YYYY-MM-DD"
 *   - a historical year     "N BC"
 * Everything else is rejected 400 — a bare year like "1944" is NOT accepted,
 * and an empty string is NOT accepted either. Because the two formats are
 * mutually exclusive, this control offers a segmented switch rather than a
 * free-text box, and emits `""` whenever it's empty so callers can drop the
 * key entirely from the payload.
 */

type Mode = "calendar" | "historical";

const HISTORICAL_RE = /^\s*\d{1,4}\s+BC$/i;

function modeOf(value: string): Mode {
  return HISTORICAL_RE.test(value) ? "historical" : "calendar";
}

function yearOf(value: string): string {
  return HISTORICAL_RE.test(value) ? value.trim().replace(/\s*BC$/i, "") : "";
}

type Props = {
  id: string;
  label: string;
  /** `""` | `"YYYY-MM-DD"` | `"N BC"`. Empty means "omit this field on submit". */
  value: string;
  onChange: (value: string) => void;
  t: (key: string, fallback: string) => string;
  required?: boolean;
  /** Optional externally-supplied validation message. */
  error?: string;
};

const DateField = ({ id, label, value, onChange, t, required, error }: Props) => {
  const [mode, setMode] = useState<Mode>(modeOf(value));
  const [year, setYear] = useState(yearOf(value));

  // Re-sync whenever the parent supplies a formatted value (e.g. re-opening a
  // family member for editing). Empty values are ignored so simply clearing
  // the field never silently flips the active mode.
  useEffect(() => {
    if (!value) return;
    const next = modeOf(value);
    setMode(next);
    if (next === "historical") setYear(yearOf(value));
  }, [value]);

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    setYear("");
    // The formats can't carry across (a calendar picker can't express BC, and
    // historical mode only supports BC), so the previous value is dropped
    // rather than silently reinterpreted as a different year.
    onChange("");
  };

  const handleYear = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, 4);
    setYear(digits);
    // Backend rejects bare years, so a year is only committed as "N BC".
    onChange(digits && Number(digits) >= 1 ? `${Number(digits)} BC` : "");
  };

  const yearInvalid = mode === "historical" && year !== "" && Number(year) < 1;
  const hint = error ?? (yearInvalid ? t("figures.date.yearInvalid", "Enter a year of 1 or more") : "");
  const pillBase =
    "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer";

  return (
    <div className="flex flex-col gap-2 w-full">
      <label htmlFor={id} className="text-sm text-gray-300">
        {label}{" "}
        {required && (
          <span aria-hidden="true" className="text-red-400">
            *
          </span>
        )}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        {/* Segmented mode switch — the active mode is always visible. */}
        <div
          role="group"
          aria-label={t("figures.date.modeLabel", "Date entry mode")}
          className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1"
        >
          <button
            type="button"
            aria-pressed={mode === "calendar"}
            onClick={() => switchMode("calendar")}
            className={`${pillBase} ${
              mode === "calendar"
                ? "bg-foreground text-primary-bg font-medium"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Calendar size={13} aria-hidden="true" />
            {t("figures.date.calendarMode", "Calendar")}
          </button>
          <button
            type="button"
            aria-pressed={mode === "historical"}
            onClick={() => switchMode("historical")}
            className={`${pillBase} ${
              mode === "historical"
                ? "bg-foreground text-primary-bg font-medium"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Hourglass size={13} aria-hidden="true" />
            {t("figures.date.historicalMode", "Historical (BC)")}
          </button>
        </div>

        {mode === "calendar" ? (
          <input
            id={id}
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            className="input h-11 w-auto flex-1 min-w-[10rem] [color-scheme:dark]"
          />
        ) : (
          <div
            className={`flex flex-1 min-w-[10rem] items-center rounded-md border bg-transparent transition ${
              error ? "border-red-400/70" : "border-gray-txt-50/50 focus-within:border-foreground"
            }`}
          >
            <input
              id={id}
              inputMode="numeric"
              placeholder={t("figures.date.yearPh", "e.g. 399")}
              value={year}
              onChange={(e) => handleYear(e.target.value)}
              aria-invalid={Boolean(error)}
              className="w-full rounded-md bg-transparent px-4 py-3 text-gray-100 placeholder-gray-400 outline-none placeholder:text-sm"
            />
            <span
              aria-hidden="true"
              className="shrink-0 border-l border-white/10 px-3 py-3 text-xs font-medium text-gray-400"
            >
              BC
            </span>
          </div>
        )}
      </div>

      {hint && (
        <p role="alert" className="text-sm text-red-400">
          {hint}
        </p>
      )}
    </div>
  );
};

export default DateField;
