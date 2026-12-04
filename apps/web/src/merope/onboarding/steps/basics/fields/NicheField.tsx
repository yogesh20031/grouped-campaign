import { Alert, AlertDescription, SelectableBadge } from "@gc/ui";
import { Target } from "lucide-react";

export interface NicheOption {
  id?: string | null;
  name?: string | null;
  icon?: string | null;
}

interface NicheFieldProps {
  niches: NicheOption[];
  value: string[];
  onChange: (ids: string[]) => void;
  removedNiches?: NicheOption[];
}

const MAX_NICHES = 3;

export const NicheField = ({
  niches,
  value,
  onChange,
  removedNiches = [],
}: NicheFieldProps) => {
  const hasReachedLimit = value.length >= MAX_NICHES;

  const toggleNiche = (nicheId: string) => {
    const next = value.includes(nicheId)
      ? value.filter((id) => id !== nicheId)
      : [...value, nicheId];
    onChange(next);
  };

  if (!niches.length) return null;

  return (
    <div className="flex flex-col gap-3">
      {removedNiches.length > 0 && (
        <Alert variant="warning">
          <AlertDescription className="flex flex-col gap-2">
            <span>
              One or more of your previously selected niches is no longer
              available. Please choose a replacement.
            </span>
            <div className="flex flex-wrap gap-2">
              {removedNiches.map((niche) => (
                <SelectableBadge
                  key={niche.id}
                  variant="default"
                  disabled
                  className="border-destructive/40 bg-destructive/5 pointer-events-none opacity-75"
                  renderPrefix={() =>
                    niche.icon ? (
                      <img
                        src={niche.icon}
                        alt=""
                        className="size-4 shrink-0 object-contain opacity-60 dark:invert"
                      />
                    ) : (
                      <Target className="size-4 shrink-0 object-contain opacity-60 dark:invert" />
                    )
                  }
                >
                  {niche.name}
                </SelectableBadge>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap gap-3">
        {niches.map((niche) => {
          if (!niche.id) return null;
          const nicheId = niche.id;
          const isSelected = value.includes(nicheId);
          const isDisabled = hasReachedLimit && !isSelected;
          return (
            <div key={nicheId} className="max-w-full flex-none">
              <SelectableBadge
                variant={isSelected ? "primary" : "default"}
                onClick={() => !isDisabled && toggleNiche(nicheId)}
                disabled={isDisabled}
                renderPrefix={() =>
                  niche.icon ? (
                    <img
                      src={niche.icon}
                      alt=""
                      className="size-4 shrink-0 object-contain dark:invert"
                    />
                  ) : (
                    <div
                      className={`size-4 shrink-0 rounded-sm ${
                        isSelected ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  )
                }
              >
                {niche.name}
              </SelectableBadge>
            </div>
          );
        })}
      </div>
    </div>
  );
};
