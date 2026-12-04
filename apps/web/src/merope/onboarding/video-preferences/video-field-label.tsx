import { FieldLabel } from "@gc/ui";
import { AlertTriangle } from "lucide-react";

const slugify = (value: string) => value.toLowerCase().replace(/\s+/g, "-");

export const VideoFieldLabel = ({
  label,
  isMissing,
  children,
}: {
  label: string;
  isMissing: boolean;
  children?: React.ReactNode;
}) => (
  <div className="flex w-full items-center justify-between gap-2">
    <div className="flex items-center gap-1.5">
      <FieldLabel dataTestId={`${slugify(label)}-label`}>{label}</FieldLabel>
      {isMissing && (
        <AlertTriangle
          className="text-warning size-4 shrink-0"
          aria-label={`${label} is required`}
        />
      )}
    </div>
    {children}
  </div>
);
