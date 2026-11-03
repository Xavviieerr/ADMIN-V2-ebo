// Error model for the community moderation API boundary.

export class CommunityApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly raw: unknown;

  constructor(status: number, messages: string[] | string, raw?: unknown) {
    super(Array.isArray(messages) ? messages.join("; ") : messages);
    this.name = "CommunityApiError";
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

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export function getCommunityErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof CommunityApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Safely read a JSON body; returns null for empty/non-JSON responses. */
export async function readJsonSafe(res: Response): Promise<unknown> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractMessages(
  body: unknown,
  fallback: string,
  status: number,
): string[] | string {
  // 5xx messages are internal and not useful to moderators.
  if (status >= 500) return fallback;

  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (Array.isArray(message)) {
      const items = message.filter((item): item is string => typeof item === "string");
      if (items.length > 0) return items;
    }
    if (typeof message === "string" && message.length > 0) return message;
  }
  return fallback;
}

export async function throwForResponse(
  res: Response,
  path: string,
  fallback: string,
): Promise<never> {
  const body = await readJsonSafe(res);
  throw new CommunityApiError(
    res.status,
    extractMessages(body, fallback, res.status),
    body ?? { path },
  );
}
