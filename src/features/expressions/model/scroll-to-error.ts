import { expressionErrorFieldId } from "./form";
import type { ExpressionFormErrors } from "./types";

/**
 * Scrolls the first invalid field into view and focuses it when focusable.
 * Falls back to the form-level error summary if the field is not mounted.
 */
export function scrollToExpressionError(
  errors: ExpressionFormErrors,
  fallbackId = "expression-form-errors",
): void {
  if (typeof document === "undefined") return;
  const firstKey = Object.keys(errors)[0];
  const targetId = firstKey ? expressionErrorFieldId(firstKey) : fallbackId;
  const byField = document.getElementById(targetId);
  const target = byField ?? document.getElementById(fallbackId);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  if (typeof (target as HTMLElement).focus === "function") {
    (target as HTMLElement).focus({ preventScroll: true });
  }
}
