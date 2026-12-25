export type ExpressionActorRef =
  | string
  | {
      id?: string | null;
      username?: string | null;
      firstName?: string | null;
      lastName?: string | null;
      email?: string | null;
    }
  | null
  | undefined;

/** Extracts the user ID from an actor field that may be an ID or an object. */
export function getExpressionActorId(actor: ExpressionActorRef): string | null {
  if (typeof actor === "string") return actor.trim() || null;
  if (!actor || typeof actor !== "object") return null;
  const id = actor.id;
  return typeof id === "string" && id.trim() ? id.trim() : null;
}

/** Human-readable fallback label when the actor's name was not resolved. */
export function getExpressionActorLabel(actor: ExpressionActorRef): string | null {
  if (typeof actor === "string") return actor.trim() || null;
  if (!actor || typeof actor !== "object") return null;
  const fullName = [actor.firstName, actor.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  return (
    fullName ||
    actor.username?.trim() ||
    actor.email?.trim() ||
    getExpressionActorId(actor)
  );
}

/** Submitter/creator ID for an expression detail response. */
export function getExpressionSubmitterId(expression: {
  submittedById?: string | null;
  submittedBy?: ExpressionActorRef;
}): string | null {
  const explicitId = expression.submittedById?.trim();
  if (explicitId) return explicitId;
  return getExpressionActorId(expression.submittedBy);
}

/**
 * Only the user who created an expression can submit it for review or
 * withdraw it back to drafts.
 */
export function isExpressionOwner(
  expression: {
    submittedById?: string | null;
    submittedBy?: ExpressionActorRef;
  },
  userId?: string | null,
): boolean {
  const submitterId = getExpressionSubmitterId(expression);
  return Boolean(submitterId && userId && submitterId === userId);
}
