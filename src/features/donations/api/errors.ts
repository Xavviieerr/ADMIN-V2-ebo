export class DonationsApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly raw: unknown;

  constructor(status: number, messages: string[] | string, raw?: unknown) {
    super(Array.isArray(messages) ? messages.join("; ") : messages);
    this.name = "DonationsApiError";
    this.status = status;
    this.messages = Array.isArray(messages) ? messages : [messages];
    this.raw = raw;
  }

  get isValidation(): boolean {
    return this.status === 400;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }
}

export function getDonationsErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof DonationsApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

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
  if (status >= 500) return fallback;
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (Array.isArray(message)) {
      const items = message.filter(
        (item): item is string => typeof item === "string",
      );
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
  throw new DonationsApiError(
    res.status,
    extractMessages(body, fallback, res.status),
    body ?? { path },
  );
}
