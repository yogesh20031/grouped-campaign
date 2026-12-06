"use server";

import { redirect } from "next/navigation";
import type { z } from "zod";

import { authResponseSchema, loginSchema, signUpSchema, UserRole } from "@gc/shared";
import type { SessionUser } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { homePathFor } from "@/lib/session";
import { clearSession, setSession } from "@/lib/session-cookie";
import { loginPath, surfacePath } from "@/lib/surface";

import type { AuthFormState } from "./form-state";

const fieldErrors = (error: z.ZodError): AuthFormState => ({
  message: "Please check the highlighted fields.",
  fields: Object.fromEntries(error.issues.map((issue) => [issue.path.join("."), issue.message])),
});

const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

const list = (formData: FormData, name: string) =>
  formData.getAll(name).filter((value): value is string => typeof value === "string");

const afterAuthPath = (user: SessionUser, invitationToken: string) =>
  invitationToken && user.role === UserRole.BUSINESS
    ? `/invitation/${invitationToken}`
    : homePathFor(user);

const wrongFormMessage = (role: string) =>
  role === UserRole.CREATOR
    ? "This is a creator account. Log in on the phone on the right."
    : "This is a brand account. Log in with the brand form.";

export async function loginAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: text(formData, "email"),
    password: text(formData, "password"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);

  const result = await apiFetch("/auth/login", {
    method: "POST",
    body: parsed.data,
    schema: authResponseSchema,
  });
  if (!result.ok) return { message: result.message, fields: result.fields };

  // Brands and creators log in on different forms. This only points people to the right one;
  // each account is still checked by the API, so skipping it gains nothing.
  const { user } = result.data;
  const formRole = text(formData, "role");
  if (formRole && user.role !== formRole) {
    return { message: wrongFormMessage(user.role), fields: {} };
  }

  await setSession(result.data.token);
  redirect(await surfacePath(afterAuthPath(user, text(formData, "invitationToken"))));
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const role = text(formData, "role");
  const invitationToken = text(formData, "invitationToken");
  const common = {
    fullName: text(formData, "fullName"),
    email: text(formData, "email"),
    password: text(formData, "password"),
  };

  const parsed = signUpSchema.safeParse(
    role === UserRole.CREATOR
      ? {
          ...common,
          role,
          displayName: text(formData, "displayName"),
          location: text(formData, "location"),
          niches: list(formData, "niches"),
          platforms: list(formData, "platforms"),
        }
      : {
          ...common,
          role: UserRole.BUSINESS,
          businessName: text(formData, "businessName"),
          category: text(formData, "category"),
          ...(invitationToken ? { invitationToken } : {}),
        },
  );
  if (!parsed.success) return fieldErrors(parsed.error);

  const result = await apiFetch("/auth/sign-up", {
    method: "POST",
    body: parsed.data,
    schema: authResponseSchema,
  });
  if (!result.ok) return { message: result.message, fields: result.fields };

  await setSession(result.data.token);
  redirect(await surfacePath(afterAuthPath(result.data.user, invitationToken)));
}

export async function logoutAction() {
  await clearSession();
  redirect(await loginPath());
}
