export const commentValidationRules = {
    text: {
        maxLength: 1000,
        messages: {
            required: "Comment text is required.",
            length: "Comment text cannot exceed 1000 characters.",
        },
    },
};

export const commentValidators = {
    text: (value: string): string => {
        const trimmed = value.trim();
        const rules = commentValidationRules.text;

        if (!trimmed) {
            return rules.messages.required;
        }

        if (trimmed.length > rules.maxLength) {
            return rules.messages.length;
        }

        return "";
    },
};

type ValidationRules<T> = {
    [K in keyof T]?: (value: T[K]) => string;
};

export function validateCommentFields<T extends object>(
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