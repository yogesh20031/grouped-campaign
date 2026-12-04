import type { ReactNode } from "react";

import { FieldLabel } from "@gc/ui";

type StepFieldProps = {
  label: string;
  testId: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
};

export function StepField({ label, testId, htmlFor, hint, children }: StepFieldProps) {
  return (
    <div className="space-y-3">
      <FieldLabel htmlFor={htmlFor} dataTestId={`${testId}-label`}>
        {label}
      </FieldLabel>
      {children}
      {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
    </div>
  );
}
