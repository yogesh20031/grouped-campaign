import { Input, cn } from "@gc/ui";

type MoneyInputProps = {
  id: string;
  cents: number;
  onChange: (cents: number) => void;
  label: string;
  invalid?: boolean;
  className?: string;
};

export function MoneyInput({ id, cents, onChange, label, invalid, className }: MoneyInputProps) {
  return (
    <div className={cn("relative", className)}>
      <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">
        $
      </span>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={1}
        value={cents === 0 ? "" : String(cents / 100)}
        placeholder="0"
        aria-label={label}
        aria-invalid={invalid}
        onChange={(event) => onChange(toCents(event.target.value))}
        className="pl-7"
        dataTestId={id}
      />
    </div>
  );
}

const toCents = (value: string) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) : 0;
};
