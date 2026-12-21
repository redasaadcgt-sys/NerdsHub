import { API_BASE_URL } from "../config/config";

export const getImageUrl = (imageUrl?: string | null): string => {
    if (!imageUrl) return "";

    // Local image previews
    if (
        imageUrl.startsWith("data:") ||
        imageUrl.startsWith("blob:")
    ) {
        return imageUrl;
    }

    // Already a complete URL
    if (/^https?:\/\//i.test(imageUrl)) {
        return imageUrl;
    }

    // Images stored on the API server
    return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};