export const accountValidationRules = {
    name: {
        minLength: 2,
        maxLength: 50,
        pattern: /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u,
        messages: {
            length: "Name must be between 2 and 50 characters.",
            format: "Name can contain only letters, spaces, hyphens, and apostrophes.",
        },
    },

    username: {
        minLength: 3,
        maxLength: 20,
        pattern: /^[a-zA-Z0-9_]+$/,
        messages: {
            length: "Username must be between 3 and 20 characters.",
            format: "Username can contain only letters, numbers, and underscores.",
        },
    },

    email: {
        maxLength: 254,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        messages: {
            required: "Email must not be empty or exceed 254 characters.",
            format: "Please enter a valid email address.",
        },
    },

    password: {
        minLength: 8,
        maxLength: 128,
        messages: {
            length: "Password must be between 8 and 128 characters.",
        },
    },
};


export const accountValidators = {
    name: (value: string): string => {
        const trimmed = value.trim();
        const rules = accountValidationRules.name;

        if (trimmed.length < rules.minLength || trimmed.length > rules.maxLength) {
            return rules.messages.length;
        }

        if (!rules.pattern.test(trimmed)) {
            return rules.messages.format;
        }

        return "";
    },

    username: (value: string): string => {
        const trimmed = value.trim();
        const rules = accountValidationRules.username;

        if (trimmed.length < rules.minLength || trimmed.length > rules.maxLength) {
            return rules.messages.length;
        }

        if (!rules.pattern.test(trimmed)) {
            return rules.messages.format;
        }

        return "";
    },

    email: (value: string): string => {
        const trimmed = value.trim();
        const rules = accountValidationRules.email;

        if (!trimmed || trimmed.length > rules.maxLength) {
            return rules.messages.required;
        }

        if (!rules.pattern.test(trimmed)) {
            return rules.messages.format;
        }

        return "";
    },

    password: (value: string): string => {
        const rules = accountValidationRules.password;

        if (value.length < rules.minLength || value.length > rules.maxLength) {
            return rules.messages.length;
        }

        return "";
    },

    confirmPassword: (value: string, password: string): string => {
        return value === password ? "" : "Passwords do not match.";
    },
};

type ValidationRules<T> = {
    [K in keyof T]?: (value: string) => string;
};

export function validateAccountFields<T extends Record<string, string>>(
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