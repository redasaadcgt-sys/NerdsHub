export const searchValidationRules = {
    query: {
        maxLength: 100,
        messages: {
            required: "Search query is required.",
            length: "Search query cannot exceed 100 characters.",
        },
    },
};

export const searchValidators = {
    query: (value: string): string => {
        const trimmed = value.trim();
        const rules = searchValidationRules.query;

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

export function validateSearchFields<T extends object>(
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