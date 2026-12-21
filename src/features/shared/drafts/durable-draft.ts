import { decodeJwtPayload } from "@/features/auth/utils/jwt";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";

/**
 * Durable, same-device draft storage for the creation wizards.
 *
 * Drafts live in user-scoped localStorage keys (outside redux-persist's
 * `persist:root`) so they survive logout and session expiry. The owner id is
 * resolved from the JWT identity claims, with a sessionStorage hint and the
 * persisted auth slice as fallbacks for moments when cookies were just cleared.
 */

export const DRAFT_SCHEMA_VERSION = 1;
export const DRAFT_KEY_PREFIX = "guono-admin:create-draft";
const OWNER_HINT_KEY = "guono-admin:create-draft-owner-hint";
const PERSIST_ROOT_KEY = "persist:root";

export type DraftStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

export type DraftEnvelope = {
  version: number;
  updatedAt: number;
  data: unknown;
};

export type DraftLoadResult<T> =
  | { status: "empty" }
  | { status: "loaded"; data: T; updatedAt: number }
  | { status: "corrupt" }
  | { status: "unavailable" };

export type DraftSaveResult =
  | { ok: true }
  | { ok: false; reason: "quota" | "unavailable" | "unknown" };

export function draftStorageKey(moduleName: string, ownerId: string): string {
  return `${DRAFT_KEY_PREFIX}:v${DRAFT_SCHEMA_VERSION}:${encodeURIComponent(
    moduleName,
  )}:${encodeURIComponent(ownerId)}`;
}

export function defaultLocalStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function defaultSessionStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function draftOwnerFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  const candidates = [
    payload.sub,
    payload.id,
    payload.userId,
    payload.adminId,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim() !== "") {
      return candidate.trim();
    }
    if (typeof candidate === "number" && Number.isFinite(candidate)) {
      return String(candidate);
    }
  }
  return null;
}

function ownerFromPersistRoot(storage: Pick<Storage, "getItem"> | null): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PERSIST_ROOT_KEY);
    if (!raw) return null;
    const root: unknown = JSON.parse(raw);
    if (!root || typeof root !== "object") return null;
    const rootRecord = root as Record<string, unknown>;
    const auth = rootRecord.auth as Record<string, unknown> | undefined;
    const user = auth?.user as Record<string, unknown> | undefined;
    if (!user || typeof user !== "object") return null;
    const candidates = [user.id, user._id, user.userId, user.adminId, user.sub];
    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate.trim() !== "") {
        return candidate.trim();
      }
      if (typeof candidate === "number" && Number.isFinite(candidate)) {
        return String(candidate);
      }
    }
  } catch {
    // Ignore malformed persisted state.
  }
  return null;
}

function readOwnerHint(storage: Pick<Storage, "getItem"> | null): string | null {
  if (!storage) return null;
  try {
    const value = storage.getItem(OWNER_HINT_KEY);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

export function rememberDraftOwnerHint(
  ownerId: string | null,
  storage: Pick<Storage, "setItem"> | null = defaultSessionStorage(),
): void {
  if (!ownerId || !storage) return;
  try {
    storage.setItem(OWNER_HINT_KEY, ownerId);
  } catch {
    // Best effort.
  }
}

export function resolveDraftOwnerId(options?: {
  accessToken?: string | null;
  refreshToken?: string | null;
  localStorage?: Pick<Storage, "getItem"> | null;
  sessionStorage?: Pick<Storage, "getItem" | "setItem"> | null;
}): string | null {
  const local = options?.localStorage ?? defaultLocalStorage();
  const session = options?.sessionStorage ?? defaultSessionStorage();
  const accessToken =
    options?.accessToken !== undefined
      ? options.accessToken
      : tokenStorage.getAccessToken();
  const refreshToken =
    options?.refreshToken !== undefined
      ? options.refreshToken
      : tokenStorage.getRefreshToken();

  const owner =
    draftOwnerFromToken(accessToken) ??
    draftOwnerFromToken(refreshToken) ??
    readOwnerHint(session) ??
    ownerFromPersistRoot(local);

  if (owner) rememberDraftOwnerHint(owner, session);
  return owner;
}

export function parseDraftEnvelope<T>(
  raw: string | null | undefined,
  normalize: (raw: unknown) => T | null,
): DraftLoadResult<T> {
  if (!raw) return { status: "empty" };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { status: "corrupt" };
    }
    const envelope = parsed as Partial<DraftEnvelope>;
    if (
      envelope.version !== DRAFT_SCHEMA_VERSION ||
      typeof envelope.updatedAt !== "number" ||
      !Number.isFinite(envelope.updatedAt) ||
      envelope.updatedAt <= 0
    ) {
      return { status: "corrupt" };
    }
    const data = normalize(envelope.data);
    if (data === null) return { status: "corrupt" };
    return { status: "loaded", data, updatedAt: envelope.updatedAt };
  } catch {
    return { status: "corrupt" };
  }
}

export function loadDurableDraft<T>(
  moduleName: string,
  ownerId: string,
  normalize: (raw: unknown) => T | null,
  storage: DraftStorage | null = defaultLocalStorage(),
): DraftLoadResult<T> {
  if (!storage) return { status: "unavailable" };
  const key = draftStorageKey(moduleName, ownerId);
  let raw: string | null = null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { status: "unavailable" };
  }
  const result = parseDraftEnvelope(raw, normalize);
  if (result.status === "corrupt") {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore removal failures.
    }
  }
  return result;
}

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const maybe = error as { name?: string; code?: number; message?: string };
  return (
    maybe.name === "QuotaExceededError" ||
    maybe.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    maybe.code === 22 ||
    maybe.code === 1014 ||
    /quota/i.test(maybe.message ?? "")
  );
}

export function saveDurableDraft<T>(
  moduleName: string,
  ownerId: string,
  data: T,
  storage: DraftStorage | null = defaultLocalStorage(),
  now: number = Date.now(),
): DraftSaveResult {
  if (!storage) return { ok: false, reason: "unavailable" };
  const envelope: DraftEnvelope = {
    version: DRAFT_SCHEMA_VERSION,
    updatedAt: now,
    data,
  };
  try {
    storage.setItem(
      draftStorageKey(moduleName, ownerId),
      JSON.stringify(envelope),
    );
    return { ok: true };
  } catch (error) {
    if (isQuotaError(error)) return { ok: false, reason: "quota" };
    return { ok: false, reason: "unknown" };
  }
}

export function removeDurableDraft(
  moduleName: string,
  ownerId: string,
  storage: DraftStorage | null = defaultLocalStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(draftStorageKey(moduleName, ownerId));
  } catch {
    // Ignore storage failures.
  }
}
