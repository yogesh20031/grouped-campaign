import type { ComponentProps } from "react";

import { FieldError, FieldLabel, Input } from "@veel-inc/monoceros";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "dataTestId" | "id"> & {
  name: string;
  label: string;
  error?: string;
};

export function TextField({ name, label, error, ...inputProps }: TextFieldProps) {
  const errorId = `${name}-error`;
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
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <FieldError id={errorId} dataTestId={`${name}-error`}>
          {error}
        </FieldError>
      )}
    </div>
  );
}
