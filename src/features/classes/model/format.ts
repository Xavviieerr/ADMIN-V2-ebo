import {
  CLASS_OPTION_LABEL_KEYS,
  type ClassOptionCategory,
} from "./constants";

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function humanize(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function classOptionLabel(
  category: ClassOptionCategory,
  value: string | null | undefined,
  t: (key: string, fallback?: string) => string,
): string {
  if (!value) return "—";
  const categoryMap = CLASS_OPTION_LABEL_KEYS[category] as Record<string, string>;
  const key = categoryMap[value];
  return key ? t(key, humanize(value)) : humanize(value);
}

export function classGoalsLabels(
  goals: string[] | null | undefined,
  t: (key: string, fallback?: string) => string,
): string {
  if (!goals || goals.length === 0) return "—";
  return goals.map((goal) => classOptionLabel("goals", goal, t)).join(", ");
}
