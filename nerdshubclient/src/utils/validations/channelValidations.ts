import { validateImageFile } from "./commonValidation";

export const channelValidationRules = {
    channelName: {
        minLength: 3,
        maxLength: 100,
        messages: {
            required: "Channel name is required.",
            length: "Channel name must be between 3 and 100 characters.",
        },
    },

    description: {
        maxLength: 1000,
        messages: {
            length: "Description cannot exceed 1000 characters.",
        },
    },
};

export const channelValidators = {
    channelName: (value: string): string => {
        const trimmed = value.trim();
        const rules = channelValidationRules.channelName;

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
        const rules = channelValidationRules.description;

        if ((value?.length ?? 0) > rules.maxLength) {
            return rules.messages.length;
        }

        return "";
    },

    avatar: (file: File): string => {
        return validateImageFile(file);
    },

    banner: (file: File): string => {
        return validateImageFile(file);
    },
};

type ValidationRules<T> = {
    [K in keyof T]?: (value: T[K]) => string;
};

export function validateChannelFields<T extends object>(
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