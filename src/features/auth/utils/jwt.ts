/**
 * Minimal, dependency-free JWT payload helpers.
 *
 * These helpers are used for routing decisions only (for example, deciding
 * whether a cookie is past its `exp`). They intentionally do not verify
 * signatures: the API remains the source of truth and still rejects invalid
 * tokens with a 401.
 */

export type JwtPayload = Record<string, unknown>;

export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;

    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );

    const payload: unknown = JSON.parse(atob(padded));
    return payload && typeof payload === "object"
      ? (payload as JwtPayload)
      : null;
  } catch {
    return null;
  }
}

/**
 * Returns `true` when the token carries a numeric `exp` claim that is in the
 * past. Malformed tokens and tokens without `exp` are treated as not expired
 * so the API can make the final call.
 */
export function isTokenExpired(token: string, leewaySeconds = 0): boolean {
  const payload = decodeJwtPayload(token);
  const exp = payload?.exp;

  if (typeof exp !== "number" || !Number.isFinite(exp)) return false;

  return exp * 1000 <= Date.now() + leewaySeconds * 1000;
}
