import { cn } from "@gc/ui";

type Choice<T extends string> = { value: T; label: string; description?: string };

type ChoiceCardsProps<T extends string> = {
  label: string;
  testId: string;
  value: T;
  options: readonly Choice<T>[];
  onChange: (value: T) => void;
};

export function ChoiceCards<T extends string>({
  label,
  testId,
  value,
  options,
  onChange,
}: ChoiceCardsProps<T>) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={label}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            data-testid={`${testId}-${option.value}`}
            className={cn(
              "rounded-2xl border p-4 text-left shadow-sm transition-all hover:shadow-md",
              selected ? "border-primary bg-primary/5" : "border-border bg-card",
            )}
          >
            <span className="block text-sm font-semibold">{option.label}</span>
            {option.description && (
              <span className="text-muted-foreground mt-1 block text-xs">{option.description}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
