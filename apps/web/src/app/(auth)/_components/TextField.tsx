import type { ComponentProps } from "react";

import { FieldError, FieldLabel, Input } from "@gc/ui";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "dataTestId" | "id"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ name, label, hint, error, ...inputProps }: TextFieldProps) {
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy =
    [hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-2">
      <FieldLabel htmlFor={name} dataTestId={`${name}-label`}>
        {label}
      </FieldLabel>
      <Input
        id={name}
        name={name}
        dataTestId={`${name}-input`}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className="text-muted-foreground text-xs">
          {hint}
        </p>
      )}
      {error && (
        <FieldError id={errorId} dataTestId={`${name}-error`}>
          {error}
        </FieldError>
      )}
    </div>
  );
}
