// Error model for the Customs & Traditions API boundary.
// Preserves backend messages verbatim: validation 400s carry `message: string[]`,
// business errors carry `message: string`. Callers distinguish by `status`.

export class CustomsApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly raw: unknown;

  constructor(status: number, messages: string[] | string, raw?: unknown) {
    super(Array.isArray(messages) ? messages.join("; ") : messages);
    this.name = "CustomsApiError";
    this.status = status;
    this.messages = Array.isArray(messages) ? messages : [messages];
    this.raw = raw;
  }

  get isValidation(): boolean {
    return this.status === 400;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export function getCustomsErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof CustomsApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Safely read a JSON body; returns null for empty/non-JSON (e.g. 204). */
export async function readJsonSafe(res: Response): Promise<unknown> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractMessages(body: unknown, fallback: string, status: number): string[] | string {
  // A 5xx body only ever says "Internal server error" — useless to an admin
  // and untranslatable, so the caller's friendly fallback wins instead.
  if (status >= 500) return fallback;

  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (Array.isArray(message)) {
      const items = message.filter((m): m is string => typeof m === "string");
      if (items.length > 0) return items;
    }
    if (typeof message === "string" && message.length > 0) return message;
  }
  return fallback;
}

/** Throw a CustomsApiError for a non-OK response, preserving the backend message. */
export async function throwForResponse(
  res: Response,
  path: string,
  fallback: string,
): Promise<never> {
  const body = await readJsonSafe(res);
  throw new CustomsApiError(res.status, extractMessages(body, fallback, res.status), body ?? { path });
}
