import type { z } from "zod";

import { apiErrorSchema } from "@gc/shared";

import { getToken } from "./session-cookie";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

export type ApiFailure = {
  ok: false;
  status: number;
  code: string;
  message: string;
  fields: Record<string, string>;
};

export type ApiResult<T> = { ok: true; data: T } | ApiFailure;

type ApiOptions<Schema extends z.ZodType> = {
  schema: Schema;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  // Call as this account instead of the session's. Only the demo shortcuts (lib/demo-actions.ts) use it.
  token?: string;
};

const failure = (status: number, code: string, message: string): ApiFailure => ({
  ok: false,
  status,
  code,
  message,
  fields: {},
});

// Server-side only: it reads the session cookie, so the API token never reaches the browser.
export async function apiFetch<Schema extends z.ZodType>(
  path: string,
  { schema, method = "GET", body, token: tokenOverride }: ApiOptions<Schema>,
): Promise<ApiResult<z.infer<Schema>>> {
  const token = tokenOverride ?? (await getToken());

  let response: Response;
  try {
    response = await fetch(`${API_URL}/v1${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return failure(503, "UNAVAILABLE", "Can't reach the server. Please try again.");
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(payload);
    if (!parsed.success)
      return failure(response.status, "INTERNAL", "Something went wrong. Please try again.");
    const { code, message, fields } = parsed.data.error;
    return { ok: false, status: response.status, code, message, fields: fields ?? {} };
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success)
    return failure(502, "BAD_RESPONSE", "The server sent an unexpected response.");
  return { ok: true, data: parsed.data };
}
