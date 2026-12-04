export type SaveFailure = { ok: false; message: string; fields: Record<string, string> };

export type SaveResult = { ok: true } | SaveFailure;
