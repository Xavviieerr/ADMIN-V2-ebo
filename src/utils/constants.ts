export const BASE_URL = process.env.NEXT_PUBLIC_BASE_API_URL || "https://guono-backend-dev.up.railway.app";

// Centralized multipart image upload endpoint. Change this path in one place
// to switch every image upload that uses the shared uploadImageVariants helper.
export const IMAGE_UPLOAD_ENDPOINT = "/users/image/upload";
