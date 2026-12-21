import { authorizedFetch } from "@/features/auth/utils/authorizedFetch";
import { BASE_URL, IMAGE_UPLOAD_ENDPOINT } from "@/utils/constants";
import { toast } from "sonner";
import { handleFetchError } from "../utils/handle-fetch-error";

export type UploadedImageVariants = {
  thumbnail?: string;
  small?: string;
  medium?: string;
  large?: string;
  original?: string;
};

function extractUploadError(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (Array.isArray(message)) {
      const items = message.filter((item): item is string => typeof item === "string");
      if (items.length > 0) return items.join("; ");
    }
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

/**
 * Multipart image upload using the configured endpoint or a resource-specific
 * endpoint. Accepts raw variants objects and API-wrapped `{ data: ... }` responses.
 */
export async function uploadImageVariants(
  file: File | Blob,
  token: string | null | undefined,
  options?: {
    endpoint?: string;
    preferredFormat?: string;
    quality?: number;
    fallbackMessage?: string;
  },
): Promise<UploadedImageVariants> {
  const fallback = options?.fallbackMessage ?? "Failed to upload image";
  if (!token) throw new Error("Missing access token: redirect to login");

  const form = new FormData();
  form.append("imageFile", file);
  if (options?.preferredFormat) {
    form.append("preferredFormat", options.preferredFormat);
  }
  if (options?.quality !== undefined) {
    form.append("quality", String(options.quality));
  }

  const res = await authorizedFetch(
    `${BASE_URL}${options?.endpoint ?? IMAGE_UPLOAD_ENDPOINT}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    },
  );

  let body: unknown = null;
  try {
    const text = await res.text();
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!res.ok) {
    throw new Error(extractUploadError(body, fallback));
  }

  const envelope = body && typeof body === "object" ? body : {};
  const record =
    "data" in envelope &&
    envelope.data &&
    typeof envelope.data === "object"
      ? envelope.data
      : envelope;
  const nested =
    "variants" in record && record.variants && typeof record.variants === "object"
      ? (record as { variants: UploadedImageVariants }).variants
      : null;
  return nested ?? (record as UploadedImageVariants);
}

export const uploadImage = async ({
  token,
  formData,
  type = "word",
}: {
  token: string;
  formData: FormData;
  type?: "word" | "figures";
}) => {
  try {
    const response = await authorizedFetch(`${BASE_URL}/${type}/image/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    return { msg: "success", data: data.original };
  } catch (error) {
    const err = error as Error;
    toast.error(err.message);
    handleFetchError(err);
    return { msg: "failed", data: null };
  }
};
