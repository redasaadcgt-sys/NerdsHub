import { validateImageFile, validateVideoFile } from "./commonValidation";

export const videoValidationRules = {
    title: {
        minLength: 3,
        maxLength: 200,
        messages: {
            required: "Video title is required.",
            length: "Video title must be between 3 and 200 characters.",
        },
    },

    description: {
        maxLength: 1000,
        messages: {
            length: "Description cannot exceed 1000 characters.",
        },
    },

    videoFile: {
        maxSize: 500 * 1024 * 1024,
        messages: {
            required: "Please select a video file.",
            type: "Please select a valid video file.",
            size: "Video size must be less than 500MB.",
        },
    },
};

export const videoValidators = {
    title: (value: string): string => {
        const trimmed = value.trim();
        const rules = videoValidationRules.title;

        if (!trimmed) {
            return rules.messages.required;
        }

        if (
            trimmed.length < rules.minLength ||
            trimmed.length > rules.maxLength
        ) {
            return rules.messages.length;
        }

        return "";
    },

    description: (value: string | null): string => {
        const rules = videoValidationRules.description;

        if ((value?.length ?? 0) > rules.maxLength) {
            return rules.messages.length;
        }

        return "";
    },

    videoFile: (file: File | null): string => {
        if (!file) {
            return "Please select a video file.";
        }

        return validateVideoFile(file);
    },

    thumbnail: (file: File | null): string => {
        if (!file) return "";

        return validateImageFile(file);
    },
};

type ValidationRules<T> = {
    [K in keyof T]?: (value: T[K]) => string;
};

export function validateVideoFields<T extends object>(
    values: T,
    rules: ValidationRules<T>
): Partial<Record<keyof T, string>> {
    const errors: Partial<Record<keyof T, string>> = {};

    for (const field of Object.keys(rules) as Array<keyof T>) {
        const validator = rules[field];

        if (validator) {
            const error = validator(values[field]);

            if (error) {
                errors[field] = error;
            }
        }
    }

    return errors;
}