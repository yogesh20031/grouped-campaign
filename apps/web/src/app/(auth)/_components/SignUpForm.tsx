"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { BUSINESS_CATEGORIES, CREATOR_NICHES, CREATOR_PLATFORMS, UserRole } from "@gc/shared";
import {
  Button,
  cn,
  FieldError,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@gc/ui";

import { submitWithoutReset } from "@/helpers/submitWithoutReset";

import { signUpAction } from "../actions";
import { EMPTY_FORM_STATE } from "../form-state";
import { ChoiceChips } from "./ChoiceChips";
import { FormMessage } from "./FormMessage";
import { TextField } from "./TextField";

const ROLE_OPTIONS = [
  {
    value: UserRole.BUSINESS,
    title: "Brand",
    description: "Create campaigns and work with creators",
  },
  { value: UserRole.CREATOR, title: "Creator", description: "Make videos for brands and get paid" },
];

type SignUpFormProps = { invitationToken: string; invitedEmail?: string };

export function SignUpForm({ invitationToken, invitedEmail = "" }: SignUpFormProps) {
  const [state, formAction, isPending] = useActionState(signUpAction, EMPTY_FORM_STATE);
  const [role, setRole] = useState<UserRole>(UserRole.BUSINESS);
  const [category, setCategory] = useState("");
  const isInvited = invitationToken !== "";
  const hasInvitedEmail = invitedEmail !== "";
  const loginHref = isInvited ? `/login?invitation=${invitationToken}` : "/login";

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="space-y-5" noValidate>
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="invitationToken" value={invitationToken} />
      <FormMessage message={state.message} />

      {!isInvited && (
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="I am a">
          {ROLE_OPTIONS.map((option) => (
            <RoleOption
              key={option.value}
              title={option.title}
              description={option.description}
              isSelected={role === option.value}
              onSelect={() => setRole(option.value)}
            />
          ))}
        </div>
      )}

      <TextField
        name="fullName"
        label="Full name"
        autoComplete="name"
        placeholder="Enter your name"
        error={state.fields.fullName}
      />
      <TextField
        name="email"
        label="Email"
        defaultValue={invitedEmail}
        readOnly={hasInvitedEmail}
        hint={
          hasInvitedEmail
            ? "The invite was sent to this email, so your account uses it."
            : undefined
        }
        className={
          hasInvitedEmail ? "bg-muted text-muted-foreground cursor-not-allowed" : undefined
        }
        type="email"
        autoComplete="email"
        placeholder={role === UserRole.BUSINESS ? "Your business email" : "name@company.com"}
        error={state.fields.email}
      />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={state.fields.password}
      />

      {role === UserRole.BUSINESS ? (
        <>
          <TextField
            name="businessName"
            label="Business name"
            autoComplete="organization"
            placeholder="Enter your business name"
            error={state.fields.businessName}
          />
          <div className="space-y-2">
            <FieldLabel dataTestId="category-label">Business category</FieldLabel>
            <input type="hidden" name="category" value={category} />
            <Select value={category} onValueChange={setCategory} dataTestId="category-select">
              <SelectTrigger className="w-full" dataTestId="category-trigger">
                <SelectValue placeholder="Select a category" dataTestId="category-value" />
              </SelectTrigger>
              <SelectContent dataTestId="category-content">
                {BUSINESS_CATEGORIES.map((option) => (
                  <SelectItem key={option} value={option} dataTestId={`category-item-${option}`}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {state.fields.category && (
              <FieldError dataTestId="category-error">Select a category</FieldError>
            )}
          </div>
        </>
      ) : (
        <>
          <TextField
            name="displayName"
            label="Display name"
            placeholder="The name brands will see"
            error={state.fields.displayName}
          />
          <TextField
            name="location"
            label="Location"
            placeholder="City or neighbourhood"
            error={state.fields.location}
          />
          <ChoiceChips
            name="niches"
            label="Niche"
            options={CREATOR_NICHES}
            error={state.fields.niches}
          />
          <ChoiceChips
            name="platforms"
            label="Social Platform"
            options={CREATOR_PLATFORMS}
            error={state.fields.platforms}
          />
        </>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={isPending}
        dataTestId="sign-up-submit-button"
      >
        {isPending ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-muted-foreground text-center text-sm">
        Already have an account?{" "}
        <Link href={loginHref} className="text-primary font-medium">
          Log in
        </Link>
      </p>
    </form>
  );
}

type RoleOptionProps = {
  title: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
};

function RoleOption({ title, description, isSelected, onSelect }: RoleOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className={cn("rounded-xl border p-4 text-left transition-colors", {
        "border-primary bg-primary/5": isSelected,
        "border-border hover:border-primary/40": !isSelected,
      })}
    >
      <span className="block font-medium">{title}</span>
      <span className="text-muted-foreground block text-xs">{description}</span>
    </button>
  );
}
