"use client";

import type { ReactNode } from "react";
import { useActionState } from "react";

import type { UserRole } from "@gc/shared";

import { Button } from "@gc/ui";

import { submitWithoutReset } from "@/helpers/submitWithoutReset";

import { loginAction } from "../actions";
import { EMPTY_FORM_STATE } from "../form-state";
import { FormMessage } from "./FormMessage";
import { TextField } from "./TextField";

type LoginFormProps = {
  role: UserRole;
  footer: ReactNode;
  invitationToken?: string;
  defaultEmail?: string;
  defaultPassword?: string;
};

export function LoginForm({
  role,
  footer,
  invitationToken = "",
  defaultEmail = "",
  defaultPassword = "",
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, EMPTY_FORM_STATE);

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="space-y-5" noValidate>
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="invitationToken" value={invitationToken} />
      <FormMessage message={state.message} />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        defaultValue={defaultEmail}
        error={state.fields.email}
      />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        defaultValue={defaultPassword}
        error={state.fields.password}
      />
      <Button
        type="submit"
        className="w-full"
        disabled={isPending}
        dataTestId="login-submit-button"
      >
        {isPending ? "Logging in..." : "Log in"}
      </Button>
      <p className="text-muted-foreground text-center text-sm">{footer}</p>
    </form>
  );
}
