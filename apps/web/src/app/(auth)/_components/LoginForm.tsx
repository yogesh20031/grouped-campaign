"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@gc/ui";

import { submitWithoutReset } from "@/helpers/submitWithoutReset";

import { loginAction } from "../actions";
import { EMPTY_FORM_STATE } from "../form-state";
import { FormMessage } from "./FormMessage";
import { TextField } from "./TextField";

type LoginFormProps = { invitationToken: string; invitedEmail?: string };

export function LoginForm({ invitationToken, invitedEmail = "" }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, EMPTY_FORM_STATE);
  const signUpHref = invitationToken ? `/sign-up?invitation=${invitationToken}` : "/sign-up";

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="space-y-5" noValidate>
      <input type="hidden" name="invitationToken" value={invitationToken} />
      <FormMessage message={state.message} />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        defaultValue={invitedEmail}
        error={state.fields.email}
      />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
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
      <p className="text-muted-foreground text-center text-sm">
        New to Veel?{" "}
        <Link href={signUpHref} className="text-primary font-medium">
          Sign up
        </Link>
      </p>
    </form>
  );
}
