export type AuthFormState = { message: string | null; fields: Record<string, string> };

export const EMPTY_FORM_STATE: AuthFormState = { message: null, fields: {} };
