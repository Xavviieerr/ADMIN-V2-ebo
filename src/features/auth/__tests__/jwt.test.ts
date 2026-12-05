import { describe, it, expect } from "vitest";
import { decodeJwtPayload, isTokenExpired } from "@/features/auth/utils/jwt";
import { buildLoginRedirectUrl } from "@/features/auth/utils/session";

function makeToken(payload: Record<string, unknown>): string {
  const base64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `header.${base64}.signature`;
}

describe("jwt helpers", () => {
  it("decodes a payload", () => {
    const token = makeToken({ sub: "u1", exp: 123 });

    expect(decodeJwtPayload(token)).toEqual({ sub: "u1", exp: 123 });
  });

  it("returns null for malformed tokens", () => {
    expect(decodeJwtPayload("not-a-jwt")).toBeNull();
  });

  it("detects expired tokens", () => {
    const token = makeToken({ exp: Math.floor(Date.now() / 1000) - 60 });

    expect(isTokenExpired(token)).toBe(true);
  });

  it("keeps future tokens alive", () => {
    const token = makeToken({ exp: Math.floor(Date.now() / 1000) + 60 });

    expect(isTokenExpired(token)).toBe(false);
  });

  it("treats tokens without exp as not expired", () => {
    expect(isTokenExpired(makeToken({ sub: "u1" }))).toBe(false);
  });
});

describe("buildLoginRedirectUrl", () => {
  it("preserves the current path and query", () => {
    expect(buildLoginRedirectUrl("/users/123", "?role=contributor")).toBe(
      "/login?from=%2Fusers%2F123%3Frole%3Dcontributor",
    );
  });

  it("adds the expired flag", () => {
    expect(buildLoginRedirectUrl("/home", "", "expired")).toBe(
      "/login?from=%2Fhome&expired=1",
    );
  });

  it("does not add from when already on login", () => {
    expect(buildLoginRedirectUrl("/login")).toBe("/login");
  });
});
