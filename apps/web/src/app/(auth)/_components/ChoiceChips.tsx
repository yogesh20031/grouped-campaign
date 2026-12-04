"use client";

import { useState } from "react";

import { FieldError, FieldLabel, SelectableBadge } from "@veel-inc/monoceros";

type ChoiceChipsProps = {
  name: string;
  label: string;
  options: readonly string[];
  error?: string;
};

export function ChoiceChips({ name, label, options, error }: ChoiceChipsProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (option: string) =>
    setSelected((current) =>
      current.includes(option) ? current.filter((value) => value !== option) : [...current, option],
    );

  return (
    <div className="space-y-2">
      <FieldLabel dataTestId={`${name}-label`}>{label}</FieldLabel>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((option) => (
          <SelectableBadge
            key={option}
            variant={selected.includes(option) ? "primary" : "default"}
            onClick={() => toggle(option)}
          >
            {option}
          </SelectableBadge>
        ))}
      </div>
      {selected.map((value) => (
        <input key={value} type="hidden" name={name} value={value} />
      ))}
      {error && <FieldError dataTestId={`${name}-error`}>{error}</FieldError>}
    </div>
  );
}
