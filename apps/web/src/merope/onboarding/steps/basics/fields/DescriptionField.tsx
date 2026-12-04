import type { ReactNode } from "react";
import { Textarea } from "@gc/ui";

interface DescriptionFieldProps {
  value: string | null | undefined;
  onChange: (value: string) => void;
  action?: ReactNode;
}

export const DescriptionField = ({
  value,
  onChange,
  action,
}: DescriptionFieldProps) => (
  <div className="flex w-full items-center gap-2">
    <Textarea
      dataTestId="video-script-input"
      data-echo="video-script-input"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Provide your campaign description"
      className="bg-card border-border max-h-36 flex-1 rounded-2xl border sm:max-h-60"
    />
    {action}
  </div>
);
