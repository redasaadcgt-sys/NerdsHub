const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_VIDEO_TYPES = [
    "video/mp4",
    "video/quicktime",
    "video/webm",
];

const MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500 MB

export const validateImageFile = (file: File): string => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return "Only JPG, PNG, and WEBP images are allowed.";
    }

    if (file.size > MAX_IMAGE_SIZE) {
        return "Image size cannot exceed 5 MB.";
    }

    return "";
};

export const validateVideoFile = (file: File): string => {
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        return "Only MP4, MOV, and WEBM videos are allowed.";
    }

    if (file.size > MAX_VIDEO_SIZE) {
        return "Video size cannot exceed 500 MB.";
    }

    return "";
};