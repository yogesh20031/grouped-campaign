import { Trash2 } from "lucide-react";

import { Button, FieldError, FieldLabel, Input } from "@gc/ui";

export type InvitedBrandDraft = { id: string; name: string; email: string };

type InvitedBrandRowProps = {
  index: number;
  row: InvitedBrandDraft;
  nameError?: string;
  emailError?: string;
  onChange: (patch: Partial<InvitedBrandDraft>) => void;
  onRemove: () => void;
};

export function InvitedBrandRow({
  index,
  row,
  nameError,
  emailError,
  onChange,
  onRemove,
}: InvitedBrandRowProps) {
  const nameId = `invited-brand-${index}-name-input`;
  const emailId = `invited-brand-${index}-email-input`;

  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
      <div className="space-y-2">
        <FieldLabel htmlFor={nameId} dataTestId={`invited-brand-${index}-name-label`}>
          Brand name
        </FieldLabel>
        <Input
          id={nameId}
          value={row.name}
          onChange={(event) => onChange({ name: event.target.value })}
          placeholder="Bloom Florist"
          aria-invalid={Boolean(nameError)}
          dataTestId={`invited-brand-${index}-name`}
        />
        {nameError && (
          <FieldError dataTestId={`invited-brand-${index}-name-error`}>{nameError}</FieldError>
        )}
      </div>
      <div className="space-y-2">
        <FieldLabel htmlFor={emailId} dataTestId={`invited-brand-${index}-email-label`}>
          Email
        </FieldLabel>
        <Input
          id={emailId}
          type="email"
          value={row.email}
          onChange={(event) => onChange({ email: event.target.value })}
          placeholder="owner@bloom.com"
          aria-invalid={Boolean(emailError)}
          dataTestId={`invited-brand-${index}-email`}
        />
        {emailError && (
          <FieldError dataTestId={`invited-brand-${index}-email-error`}>{emailError}</FieldError>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="sm:mt-7"
        aria-label="Remove brand"
        onClick={onRemove}
        dataTestId={`invited-brand-${index}-remove`}
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}
